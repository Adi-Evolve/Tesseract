/**
 * Real-time Shape Renderer
 * Generates all objects dynamically using Canvas/SVG without external assets
 */

class ShapeRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.objects = new Map();
    }

    /**
     * Create object dynamically based on type
     */
    createObject(objData) {
        const renderer = this.getRenderer(objData.type);
        if (!renderer) {
            console.warn(`Unknown object type: ${objData.type}`);
            return null;
        }

        const obj = {
            ...objData,
            render: () => renderer.call(this, objData)
        };

        this.objects.set(objData.id, obj);
        return obj;
    }

    /**
     * Get appropriate renderer for object type
     */
    getRenderer(type) {
        const renderers = {
            'circle': this.renderCircle,
            'rect': this.renderRect,
            'line': this.renderLine,
            'arrow': this.renderArrow,
            'text': this.renderText,
            'polygon': this.renderPolygon,
            'ellipse': this.renderEllipse,
            'spring': this.renderSpring,
            'wave': this.renderWave,
            'grid': this.renderGrid,
            'vector': this.renderVector,
            'particle': this.renderParticle,
            'path': this.renderPath,
            'gauge': this.renderGauge,
            'graph': this.renderGraph,
            'complex_shape': this.renderComplexShape
        };

        return renderers[type];
    }

    /**
     * Render all objects
     */
    renderAll() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (const obj of this.objects.values()) {
            this.ctx.save();
            
            // Apply transformations
            if (obj.x !== undefined && obj.y !== undefined) {
                this.ctx.translate(obj.x, obj.y);
            }
            
            if (obj.rotation) {
                this.ctx.rotate(obj.rotation * Math.PI / 180);
            }
            
            if (obj.scale) {
                this.ctx.scale(obj.scale, obj.scale);
            }
            
            if (obj.opacity !== undefined) {
                this.ctx.globalAlpha = obj.opacity;
            }
            
            // Render the object
            obj.render();
            
            // Render label if exists
            if (obj.label) {
                this.renderLabel(obj.label, 0, obj.radius || obj.height / 2 + 20);
            }
            
            this.ctx.restore();
        }
    }

    // ===== Basic Shapes =====

    renderCircle(obj) {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, obj.radius || 20, 0, Math.PI * 2);
        
        if (obj.fill) {
            this.ctx.fillStyle = obj.fill;
            this.ctx.fill();
        }
        
        if (obj.stroke) {
            this.ctx.strokeStyle = obj.stroke;
            this.ctx.lineWidth = obj.strokeWidth || 2;
            this.ctx.stroke();
        }
    }

    renderRect(obj) {
        const w = obj.width || 100;
        const h = obj.height || 100;
        
        this.ctx.beginPath();
        this.ctx.rect(-w / 2, -h / 2, w, h);
        
        if (obj.fill) {
            this.ctx.fillStyle = obj.fill;
            this.ctx.fill();
        }
        
        if (obj.stroke) {
            this.ctx.strokeStyle = obj.stroke;
            this.ctx.lineWidth = obj.strokeWidth || 2;
            this.ctx.stroke();
        }
    }

    renderLine(obj) {
        const points = obj.points || [0, 0, 100, 100];
        
        this.ctx.beginPath();
        this.ctx.moveTo(points[0], points[1]);
        
        for (let i = 2; i < points.length; i += 2) {
            this.ctx.lineTo(points[i], points[i + 1]);
        }
        
        this.ctx.strokeStyle = obj.stroke || '#000';
        this.ctx.lineWidth = obj.strokeWidth || 2;
        this.ctx.stroke();
    }

    renderArrow(obj) {
        const points = obj.points || [0, 0, 100, 0];
        const headSize = obj.arrowheadSize || 10;
        
        // Draw line
        this.ctx.beginPath();
        this.ctx.moveTo(points[0], points[1]);
        this.ctx.lineTo(points[2], points[3]);
        this.ctx.strokeStyle = obj.stroke || '#000';
        this.ctx.lineWidth = obj.strokeWidth || 2;
        this.ctx.stroke();
        
        // Draw arrowhead
        const angle = Math.atan2(points[3] - points[1], points[2] - points[0]);
        const x = points[2];
        const y = points[3];
        
        this.ctx.beginPath();
        this.ctx.moveTo(x, y);
        this.ctx.lineTo(
            x - headSize * Math.cos(angle - Math.PI / 6),
            y - headSize * Math.sin(angle - Math.PI / 6)
        );
        this.ctx.lineTo(
            x - headSize * Math.cos(angle + Math.PI / 6),
            y - headSize * Math.sin(angle + Math.PI / 6)
        );
        this.ctx.closePath();
        this.ctx.fillStyle = obj.stroke || '#000';
        this.ctx.fill();
    }

    renderText(obj) {
        this.ctx.font = obj.fontSize ? `${obj.fontSize}px ${obj.fontFamily || 'Arial'}` : '16px Arial';
        this.ctx.fillStyle = obj.fill || '#000';
        this.ctx.textAlign = obj.align || 'center';
        this.ctx.textBaseline = obj.baseline || 'middle';
        this.ctx.fillText(obj.text || '', 0, 0);
    }

    renderPolygon(obj) {
        const points = obj.points || [];
        if (points.length < 6) return;
        
        this.ctx.beginPath();
        this.ctx.moveTo(points[0], points[1]);
        
        for (let i = 2; i < points.length; i += 2) {
            this.ctx.lineTo(points[i], points[i + 1]);
        }
        
        this.ctx.closePath();
        
        if (obj.fill) {
            this.ctx.fillStyle = obj.fill;
            this.ctx.fill();
        }
        
        if (obj.stroke) {
            this.ctx.strokeStyle = obj.stroke;
            this.ctx.lineWidth = obj.strokeWidth || 2;
            this.ctx.stroke();
        }
    }

    renderEllipse(obj) {
        const rx = obj.radiusX || obj.width / 2 || 50;
        const ry = obj.radiusY || obj.height / 2 || 30;
        
        this.ctx.beginPath();
        this.ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        
        if (obj.fill) {
            this.ctx.fillStyle = obj.fill;
            this.ctx.fill();
        }
        
        if (obj.stroke) {
            this.ctx.strokeStyle = obj.stroke;
            this.ctx.lineWidth = obj.strokeWidth || 2;
            this.ctx.stroke();
        }
    }

    // ===== Complex Shapes =====

    renderSpring(obj) {
        const coils = obj.coils || 10;
        const length = obj.length || 100;
        const amplitude = obj.amplitude || 10;
        
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        
        for (let i = 0; i <= coils * 4; i++) {
            const x = (i / (coils * 4)) * length;
            const y = amplitude * Math.sin(i * Math.PI / 2);
            this.ctx.lineTo(x, y);
        }
        
        this.ctx.strokeStyle = obj.stroke || '#000';
        this.ctx.lineWidth = obj.strokeWidth || 2;
        this.ctx.stroke();
    }

    renderWave(obj) {
        const wavelength = obj.wavelength || 50;
        const amplitude = obj.amplitude || 20;
        const length = obj.length || 200;
        const phase = obj.phase || 0;
        
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        
        for (let x = 0; x <= length; x++) {
            const y = amplitude * Math.sin((2 * Math.PI / wavelength) * x + phase);
            this.ctx.lineTo(x, y);
        }
        
        this.ctx.strokeStyle = obj.stroke || '#000';
        this.ctx.lineWidth = obj.strokeWidth || 2;
        this.ctx.stroke();
    }

    renderGrid(obj) {
        const w = obj.width || 200;
        const h = obj.height || 200;
        const spacing = obj.spacing || 20;
        
        this.ctx.strokeStyle = obj.stroke || '#ccc';
        this.ctx.lineWidth = obj.strokeWidth || 1;
        
        // Vertical lines
        for (let x = -w / 2; x <= w / 2; x += spacing) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, -h / 2);
            this.ctx.lineTo(x, h / 2);
            this.ctx.stroke();
        }
        
        // Horizontal lines
        for (let y = -h / 2; y <= h / 2; y += spacing) {
            this.ctx.beginPath();
            this.ctx.moveTo(-w / 2, y);
            this.ctx.lineTo(w / 2, y);
            this.ctx.stroke();
        }
    }

    renderVector(obj) {
        const magnitude = obj.magnitude || 50;
        const angle = (obj.angle || 0) * Math.PI / 180;
        
        const endX = magnitude * Math.cos(angle);
        const endY = magnitude * Math.sin(angle);
        
        this.renderArrow({
            points: [0, 0, endX, endY],
            stroke: obj.stroke || '#000',
            strokeWidth: obj.strokeWidth || 3,
            arrowheadSize: 12
        });
    }

    renderParticle(obj) {
        // Small circle with glow effect
        this.ctx.shadowBlur = obj.glow || 10;
        this.ctx.shadowColor = obj.fill || '#fff';
        
        this.renderCircle({
            radius: obj.radius || 5,
            fill: obj.fill || '#fff'
        });
        
        this.ctx.shadowBlur = 0;
    }

    renderPath(obj) {
        const commands = obj.pathData || [];
        
        this.ctx.beginPath();
        
        for (const cmd of commands) {
            switch (cmd.type) {
                case 'M':
                    this.ctx.moveTo(cmd.x, cmd.y);
                    break;
                case 'L':
                    this.ctx.lineTo(cmd.x, cmd.y);
                    break;
                case 'C':
                    this.ctx.bezierCurveTo(cmd.x1, cmd.y1, cmd.x2, cmd.y2, cmd.x, cmd.y);
                    break;
                case 'Q':
                    this.ctx.quadraticCurveTo(cmd.x1, cmd.y1, cmd.x, cmd.y);
                    break;
                case 'Z':
                    this.ctx.closePath();
                    break;
            }
        }
        
        if (obj.fill) {
            this.ctx.fillStyle = obj.fill;
            this.ctx.fill();
        }
        
        if (obj.stroke) {
            this.ctx.strokeStyle = obj.stroke;
            this.ctx.lineWidth = obj.strokeWidth || 2;
            this.ctx.stroke();
        }
    }

    renderGauge(obj) {
        const radius = obj.radius || 50;
        const min = obj.min || 0;
        const max = obj.max || 100;
        const value = obj.value || 0;
        
        // Draw outer circle
        this.ctx.beginPath();
        this.ctx.arc(0, 0, radius, 0.75 * Math.PI, 0.25 * Math.PI);
        this.ctx.strokeStyle = obj.stroke || '#ddd';
        this.ctx.lineWidth = 10;
        this.ctx.stroke();
        
        // Draw value arc
        const percentage = (value - min) / (max - min);
        const endAngle = 0.75 * Math.PI + percentage * 1.5 * Math.PI;
        
        this.ctx.beginPath();
        this.ctx.arc(0, 0, radius, 0.75 * Math.PI, endAngle);
        this.ctx.strokeStyle = obj.fill || '#4ade80';
        this.ctx.lineWidth = 10;
        this.ctx.stroke();
        
        // Draw needle
        const needleAngle = 0.75 * Math.PI + percentage * 1.5 * Math.PI;
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        this.ctx.lineTo(
            (radius - 15) * Math.cos(needleAngle),
            (radius - 15) * Math.sin(needleAngle)
        );
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 3;
        this.ctx.stroke();
        
        // Center dot
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 5, 0, Math.PI * 2);
        this.ctx.fillStyle = '#000';
        this.ctx.fill();
        
        // Value text
        this.ctx.font = '14px Arial';
        this.ctx.fillStyle = '#000';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(value.toFixed(1), 0, radius + 20);
    }

    renderGraph(obj) {
        const w = obj.width || 200;
        const h = obj.height || 150;
        const data = obj.data || [];
        
        // Draw axes
        this.ctx.strokeStyle = '#666';
        this.ctx.lineWidth = 2;
        
        // X-axis
        this.ctx.beginPath();
        this.ctx.moveTo(-w / 2, h / 2);
        this.ctx.lineTo(w / 2, h / 2);
        this.ctx.stroke();
        
        // Y-axis
        this.ctx.beginPath();
        this.ctx.moveTo(-w / 2, -h / 2);
        this.ctx.lineTo(-w / 2, h / 2);
        this.ctx.stroke();
        
        // Draw data
        if (data.length > 0) {
            this.ctx.strokeStyle = obj.stroke || '#3b82f6';
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            
            data.forEach((point, i) => {
                const x = -w / 2 + (i / (data.length - 1)) * w;
                const y = h / 2 - (point / 100) * h;
                
                if (i === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.ctx.lineTo(x, y);
                }
            });
            
            this.ctx.stroke();
        }
    }

    renderComplexShape(obj) {
        // For complex biological/chemical structures
        const shape = obj.shape || 'dna';
        
        switch (shape) {
            case 'dna':
                this.renderDNA(obj);
                break;
            case 'heart':
                this.renderHeart(obj);
                break;
            case 'atom':
                this.renderAtom(obj);
                break;
            case 'cell':
                this.renderCell(obj);
                break;
            case 'molecule':
                this.renderMolecule(obj);
                break;
            default:
                this.renderCircle(obj);
        }
    }

    // ===== Specialized Biological/Chemical Shapes =====

    renderDNA(obj) {
        const height = obj.height || 100;
        const turns = obj.turns || 2;
        
        this.ctx.strokeStyle = obj.stroke || '#3b82f6';
        this.ctx.lineWidth = 3;
        
        // Left strand
        this.ctx.beginPath();
        for (let y = 0; y <= height; y++) {
            const x = 10 * Math.sin((y / height) * turns * Math.PI * 2);
            if (y === 0) {
                this.ctx.moveTo(x, -height / 2 + y);
            } else {
                this.ctx.lineTo(x, -height / 2 + y);
            }
        }
        this.ctx.stroke();
        
        // Right strand
        this.ctx.beginPath();
        for (let y = 0; y <= height; y++) {
            const x = -10 * Math.sin((y / height) * turns * Math.PI * 2);
            if (y === 0) {
                this.ctx.moveTo(x, -height / 2 + y);
            } else {
                this.ctx.lineTo(x, -height / 2 + y);
            }
        }
        this.ctx.stroke();
        
        // Base pairs
        this.ctx.strokeStyle = obj.fill || '#ef4444';
        this.ctx.lineWidth = 2;
        for (let y = 0; y <= height; y += 10) {
            const x1 = 10 * Math.sin((y / height) * turns * Math.PI * 2);
            const x2 = -10 * Math.sin((y / height) * turns * Math.PI * 2);
            this.ctx.beginPath();
            this.ctx.moveTo(x1, -height / 2 + y);
            this.ctx.lineTo(x2, -height / 2 + y);
            this.ctx.stroke();
        }
    }

    renderHeart(obj) {
        const size = obj.size || 30;
        
        this.ctx.fillStyle = obj.fill || '#ef4444';
        this.ctx.beginPath();
        this.ctx.moveTo(0, size * 0.3);
        
        // Left half
        this.ctx.bezierCurveTo(
            -size * 0.5, -size * 0.3,
            -size, -size * 0.1,
            0, size * 0.8
        );
        
        // Right half
        this.ctx.bezierCurveTo(
            size, -size * 0.1,
            size * 0.5, -size * 0.3,
            0, size * 0.3
        );
        
        this.ctx.closePath();
        this.ctx.fill();
        
        if (obj.stroke) {
            this.ctx.strokeStyle = obj.stroke;
            this.ctx.lineWidth = obj.strokeWidth || 2;
            this.ctx.stroke();
        }
    }

    renderAtom(obj) {
        const radius = obj.radius || 30;
        const electrons = obj.electrons || 3;
        
        // Nucleus
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 8, 0, Math.PI * 2);
        this.ctx.fillStyle = obj.fill || '#fbbf24';
        this.ctx.fill();
        
        // Electron orbits
        for (let i = 0; i < electrons; i++) {
            const angle = (i / electrons) * Math.PI;
            
            this.ctx.save();
            this.ctx.rotate(angle);
            
            // Orbit
            this.ctx.beginPath();
            this.ctx.ellipse(0, 0, radius, radius * 0.3, 0, 0, Math.PI * 2);
            this.ctx.strokeStyle = obj.stroke || '#3b82f6';
            this.ctx.lineWidth = 1;
            this.ctx.stroke();
            
            // Electron
            this.ctx.beginPath();
            this.ctx.arc(radius, 0, 4, 0, Math.PI * 2);
            this.ctx.fillStyle = '#3b82f6';
            this.ctx.fill();
            
            this.ctx.restore();
        }
    }

    renderCell(obj) {
        const w = obj.width || 80;
        const h = obj.height || 60;
        
        // Cell membrane (irregular shape)
        this.ctx.fillStyle = obj.fill || '#a5f3fc';
        this.ctx.strokeStyle = obj.stroke || '#0891b2';
        this.ctx.lineWidth = 2;
        
        this.ctx.beginPath();
        this.ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();
        
        // Nucleus
        this.ctx.beginPath();
        this.ctx.arc(0, 0, w * 0.2, 0, Math.PI * 2);
        this.ctx.fillStyle = '#4f46e5';
        this.ctx.fill();
        
        // Organelles
        for (let i = 0; i < 5; i++) {
            const angle = (i / 5) * Math.PI * 2;
            const x = (w * 0.3) * Math.cos(angle);
            const y = (h * 0.3) * Math.sin(angle);
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, 3, 0, Math.PI * 2);
            this.ctx.fillStyle = '#059669';
            this.ctx.fill();
        }
    }

    renderMolecule(obj) {
        const atoms = obj.atoms || [
            { x: 0, y: 0, color: '#ef4444' },
            { x: 30, y: 0, color: '#3b82f6' },
            { x: 15, y: -25, color: '#22c55e' }
        ];
        
        // Draw bonds
        this.ctx.strokeStyle = '#666';
        this.ctx.lineWidth = 2;
        for (let i = 0; i < atoms.length; i++) {
            for (let j = i + 1; j < atoms.length; j++) {
                this.ctx.beginPath();
                this.ctx.moveTo(atoms[i].x, atoms[i].y);
                this.ctx.lineTo(atoms[j].x, atoms[j].y);
                this.ctx.stroke();
            }
        }
        
        // Draw atoms
        atoms.forEach(atom => {
            this.ctx.beginPath();
            this.ctx.arc(atom.x, atom.y, 10, 0, Math.PI * 2);
            this.ctx.fillStyle = atom.color;
            this.ctx.fill();
            this.ctx.strokeStyle = '#000';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        });
    }

    // ===== Helper Functions =====

    renderLabel(text, offsetX = 0, offsetY = 0) {
        this.ctx.font = '12px Arial';
        this.ctx.fillStyle = '#fff';
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 3;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        // Outline
        this.ctx.strokeText(text, offsetX, offsetY);
        // Fill
        this.ctx.fillText(text, offsetX, offsetY);
    }

    updateObject(id, updates) {
        const obj = this.objects.get(id);
        if (obj) {
            Object.assign(obj, updates);
        }
    }

    removeObject(id) {
        this.objects.delete(id);
    }

    clear() {
        this.objects.clear();
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ShapeRenderer;
}
