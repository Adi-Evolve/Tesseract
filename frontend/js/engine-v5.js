// ==========================================
// Tesseract v5.0 - Advanced Rendering Engine
// WebGL, Matter.js Physics, Advanced Particles
// ==========================================

class TesseractEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.mode = 'webgl'; // 'canvas' or 'webgl'

        // Try WebGL first, fallback to Canvas
        try {
            this.initWebGL();
        } catch (e) {
            console.warn('WebGL not available, using Canvas 2D');
            this.mode = 'canvas';
            this.initCanvas();
        }

        // Initialize Matter.js physics
        this.initPhysics();

        // Advanced particle system
        this.particlePool = [];
        this.emitters = [];

        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    // ==========================================
    // WEBGL INITIALIZATION
    // ==========================================
    initWebGL() {
        this.gl = this.canvas.getContext('webgl2', {
            alpha: false,
            antialias: true,
            powerPreference: 'high-performance'
        });

        if (!this.gl) {
            throw new Error('WebGL2 not supported');
        }

        console.log('✅ WebGL2 initialized');

        // Compile shaders
        this.shaders = {
            vertex: this.compileShader(this.gl.VERTEX_SHADER, VERTEX_SHADER),
            fragment: this.compileShader(this.gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
        };

        // Create program
        this.program = this.gl.createProgram();
        this.gl.attachShader(this.program, this.shaders.vertex);
        this.gl.attachShader(this.program, this.shaders.fragment);
        this.gl.linkProgram(this.program);

        if (!this.gl.getProgramParameter(this.program, this.gl.LINK_STATUS)) {
            throw new Error('Shader program failed: ' + this.gl.getProgramInfoLog(this.program));
        }

        this.gl.useProgram(this.program);

        // Get uniform locations
        this.uniforms = {
            resolution: this.gl.getUniformLocation(this.program, 'u_resolution'),
            time: this.gl.getUniformLocation(this.program, 'u_time'),
            color: this.gl.getUniformLocation(this.program, 'u_color')
        };

        // Create vertex buffer
        this.buffer = this.gl.createBuffer();
    }

    compileShader(type, source) {
        const shader = this.gl.createShader(type);
        this.gl.shaderSource(shader, source);
        this.gl.compileShader(shader);

        if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
            throw new Error('Shader compile error: ' + this.gl.getShaderInfoLog(shader));
        }

        return shader;
    }

    // ==========================================
    // CANVAS 2D FALLBACK
    // ==========================================
    initCanvas() {
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        this.ctx.imageSmoothingEnabled = true;
        this.ctx.imageSmoothingQuality = 'high';
        console.log('✅ Canvas 2D initialized');
    }

    // ==========================================
    // MATTER.JS PHYSICS
    // ==========================================
    initPhysics() {
        this.Matter = window.Matter;

        if (!this.Matter) {
            console.warn('Matter.js not loaded');
            return;
        }

        // Create engine
        this.physicsEngine = this.Matter.Engine.create();
        this.world = this.physicsEngine.world;

        // Configure gravity
        this.physicsEngine.world.gravity.y = 1;

        // Create renderer (hidden, for debugging)
        this.bodies = [];

        console.log('✅ Matter.js physics initialized');
    }

    addPhysicsBody(x, y, radius, options = {}) {
        if (!this.Matter) return null;

        const body = this.Matter.Bodies.circle(x, y, radius, {
            restitution: options.bounce || 0.8,
            friction: options.friction || 0.01,
            density: options.density || 0.001,
            ...options
        });

        this.Matter.World.add(this.world, body);
        this.bodies.push(body);

        return body;
    }

    updatePhysics() {
        if (!this.Matter) return;
        this.Matter.Engine.update(this.physicsEngine, 16);
    }

    // ==========================================
    // ADVANCED PARTICLE SYSTEM
    // ==========================================
    createParticleEmitter(x, y, config = {}) {
        const emitter = {
            x, y,
            type: config.type || 'fountain', // fountain, explosion, vortex, rain
            rate: config.rate || 10, // particles per frame
            angle: config.angle || 0,
            spread: config.spread || Math.PI / 4,
            speed: config.speed || 5,
            lifetime: config.lifetime || 60,
            color: config.color || '#00d4ff',
            size: config.size || 3,
            gravity: config.gravity !== undefined ? config.gravity : 0.1,
            active: true,
            particlesEmitted: 0
        };

        this.emitters.push(emitter);
        return emitter;
    }

    emitParticles(emitter) {
        if (!emitter.active) return;

        for (let i = 0; i < emitter.rate; i++) {
            const particle = this.getParticleFromPool();

            const angle = emitter.angle + (Math.random() - 0.5) * emitter.spread;
            const speed = emitter.speed * (0.8 + Math.random() * 0.4);

            particle.x = emitter.x;
            particle.y = emitter.y;
            particle.vx = Math.cos(angle) * speed;
            particle.vy = Math.sin(angle) * speed;
            particle.life = 1.0;
            particle.maxLife = emitter.lifetime;
            particle.color = emitter.color;
            particle.radius = emitter.size * (0.5 + Math.random() * 0.5);
            particle.gravity = emitter.gravity;
            particle.active = true;

            // Type-specific behavior
            switch (emitter.type) {
                case 'explosion':
                    particle.vx = (Math.random() - 0.5) * speed * 2;
                    particle.vy = (Math.random() - 0.5) * speed * 2;
                    break;
                case 'vortex':
                    particle.angularVelocity = 0.05;
                    break;
                case 'rain':
                    particle.vx = Math.random() - 0.5;
                    particle.vy = Math.abs(speed);
                    break;
            }

            emitter.particlesEmitted++;
        }
    }

    getParticleFromPool() {
        // Find inactive particle or create new
        let particle = this.particlePool.find(p => !p.active);

        if (!particle) {
            particle = {
                x: 0, y: 0, vx: 0, vy: 0,
                life: 0, maxLife: 60,
                color: '#fff', radius: 3,
                gravity: 0.1, active: false,
                angularVelocity: 0, angle: 0
            };
            this.particlePool.push(particle);
        }

        return particle;
    }

    updateParticles() {
        // Emit from active emitters
        this.emitters.forEach(emitter => {
            if (emitter.active) {
                this.emitParticles(emitter);
            }
        });

        // Update all particles
        this.particlePool.forEach(particle => {
            if (!particle.active) return;

            // Physics
            particle.vy += particle.gravity;
            particle.x += particle.vx;
            particle.y += particle.vy;

            // Vortex rotation
            if (particle.angularVelocity) {
                particle.angle += particle.angularVelocity;
                particle.vx += Math.cos(particle.angle) * 0.1;
                particle.vy += Math.sin(particle.angle) * 0.1;
            }

            // Lifetime
            particle.life -= 1 / particle.maxLife;

            if (particle.life <= 0) {
                particle.active = false;
            }
        });
    }

    renderParticles() {
        if (this.mode === 'webgl') {
            this.renderParticlesWebGL();
        } else {
            this.renderParticlesCanvas();
        }
    }

    renderParticlesCanvas() {
        this.particlePool.forEach(particle => {
            if (!particle.active || particle.life <= 0) return;

            this.ctx.save();
            this.ctx.globalAlpha = particle.life;
            this.ctx.fillStyle = particle.color;
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = particle.color;

            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fill();

            this.ctx.restore();
        });
    }

    renderParticlesWebGL() {
        // Batch render all particles with WebGL for massive performance
        const vertices = [];
        const colors = [];

        this.particlePool.forEach(particle => {
            if (!particle.active || particle.life <= 0) return;

            // Create quad for particle
            const r = particle.radius;
            vertices.push(
                particle.x - r, particle.y - r,
                particle.x + r, particle.y - r,
                particle.x - r, particle.y + r,
                particle.x + r, particle.y + r
            );

            // Parse color
            const rgb = this.hexToRgb(particle.color);
            for (let i = 0; i < 4; i++) {
                colors.push(rgb.r / 255, rgb.g / 255, rgb.b / 255, particle.life);
            }
        });

        if (vertices.length > 0) {
            // Upload to GPU and render
            // (Simplified - full implementation would use VAOs and instancing)
            this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.buffer);
            this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(vertices), this.gl.DYNAMIC_DRAW);

            // Draw
            const positionLoc = this.gl.getAttribLocation(this.program, 'a_position');
            this.gl.enableVertexAttribArray(positionLoc);
            this.gl.vertexAttribPointer(positionLoc, 2, this.gl.FLOAT, false, 0, 0);

            this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, vertices.length / 2);
        }
    }

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 0, g: 212, b: 255 };
    }

    // ==========================================
    // DRAWING METHODS
    // ==========================================
    clear(color = '#0a0a1a') {
        if (this.mode === 'webgl') {
            const rgb = this.hexToRgb(color);
            this.gl.clearColor(rgb.r / 255, rgb.g / 255, rgb.b / 255, 1.0);
            this.gl.clear(this.gl.COLOR_BUFFER_BIT);
        } else {
            this.ctx.fillStyle = color;
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }

    drawCircle(x, y, radius, color, fill = true) {
        if (this.mode === 'webgl') {
            // Use instanced rendering for circles
            // Simplified for now
        } else {
            this.ctx.save();
            this.ctx.fillStyle = color;
            this.ctx.strokeStyle = color;
            this.ctx.shadowBlur = 15;
            this.ctx.shadowColor = color;

            this.ctx.beginPath();
            this.ctx.arc(x, y, radius, 0, Math.PI * 2);

            if (fill) {
                this.ctx.fill();
            } else {
                this.ctx.lineWidth = 3;
                this.ctx.stroke();
            }

            this.ctx.restore();
        }
    }

    resize() {
        const container = this.canvas.parentElement;
        const dpr = window.devicePixelRatio || 1;

        this.canvas.width = container.clientWidth * dpr;
        this.canvas.height = container.clientHeight * dpr;
        this.canvas.style.width = container.clientWidth + 'px';
        this.canvas.style.height = container.clientHeight + 'px';

        this.centerX = this.canvas.width / 2;
        this.centerY = this.canvas.height / 2;

        if (this.mode === 'canvas') {
            this.ctx.scale(dpr, dpr);
        } else if (this.gl) {
            this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
            this.gl.uniform2f(this.uniforms.resolution, this.canvas.width, this.canvas.height);
        }
    }
}

// ==========================================
// WEBGL SHADERS
// ==========================================

const VERTEX_SHADER = `#version 300 es
in vec2 a_position;
uniform vec2 u_resolution;

void main() {
    vec2 zeroToOne = a_position / u_resolution;
    vec2 zeroToTwo = zeroToOne * 2.0;
    vec2 clipSpace = zeroToTwo - 1.0;
    
    gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec4 u_color;
uniform float u_time;

out vec4 fragColor;

void main() {
    // Glow effect
    vec2 center = gl_PointCoord - 0.5;
    float dist = length(center);
    float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
    
    fragColor = vec4(u_color.rgb, u_color.a * alpha);
}
`;

// Export for use
window.TesseractEngine = TesseractEngine;
