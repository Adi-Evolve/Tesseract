/**
 * TESSERACT ANIMATION ENGINE
 * High-performance Canvas renderer for educational animations
 * Target: 60 FPS on 600x400 canvas
 */

class AnimationEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        // Animation state
        this.script = null;
        this.isPlaying = false;
        this.isPaused = false;
        this.currentTime = 0;
        this.startTimestamp = null;
        this.speed = 1.0;

        // Drawn objects cache (for miroring, rotation, etc.)
        this.drawnObjects = new Map();

        // Animation loop ID
        this.animationFrameId = null;

        // Callbacks
        this.onTimeUpdate = null;
        this.onComplete = null;
        this.onNarrationUpdate = null;

        this.initializeCanvas();
    }

    initializeCanvas() {
        // Set canvas size
        this.canvas.width = 600;
        this.canvas.height = 400;

        // Set default styles
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
    }

    loadScript(animationScript) {
        this.script = animationScript;
        this.currentTime = 0;
        this.isPlaying = false;
        this.isPaused = false;

        // Sort frames by time
        this.script.frames.sort((a, b) => a.time - b.time);

        // Clear canvas
        this.clear();

        console.log(`Animation loaded: ${this.script.frames.length} frames, ${this.script.duration}ms`);
    }

    clear() {
        // Clear with dark background
        const gradient = this.ctx.createLinearGradient(0, 0, this.canvas.width, this.canvas.height);
        gradient.addColorStop(0, '#0f0f1a');
        gradient.addColorStop(1, '#1a0f1f');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    play() {
        if (!this.script) return;

        this.isPlaying = true;
        this.isPaused = false;
        this.startTimestamp = performance.now() - this.currentTime;
        this.animate();
    }

    pause() {
        this.isPaused = true;
        this.isPlaying = false;
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }
    }

    reset() {
        this.currentTime = 0;
        this.isPlaying = false;
        this.isPaused = false;
        this.startTimestamp = null;

        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }

        this.clear();
        this.drawnObjects.clear();

        if (this.onTimeUpdate) {
            this.onTimeUpdate(0, this.script.duration);
        }
    }

    setSpeed(speed) {
        const wasPlaying = this.isPlaying;
        if (wasPlaying) this.pause();
        this.speed = speed;
        if (wasPlaying) this.play();
    }

    animate(timestamp) {
        if (!this.isPlaying || this.isPaused) return;

        if (!this.startTimestamp) {
            this.startTimestamp = timestamp;
        }

        // Calculate current time with speed multiplier
        this.currentTime = (timestamp - this.startTimestamp) * this.speed;

        // Check if animation complete
        if (this.currentTime >= this.script.duration) {
            this.currentTime = this.script.duration;
            this.isPlaying = false;

            // Execute all remaining frames
            this.renderCurrentFrame();

            if (this.onComplete) {
                this.onComplete();
            }
            return;
        }

        // Render current frame
        this.renderCurrentFrame();

        // Update time callback
        if (this.onTimeUpdate) {
            this.onTimeUpdate(this.currentTime, this.script.duration);
        }

        // Update narration
        this.updateNarration();

        // Next frame
        this.animationFrameId = requestAnimationFrame((t) => this.animate(t));
    }

    renderCurrentFrame() {
        // Clear and redraw everything up to current time
        this.clear();

        for (const frame of this.script.frames) {
            if (frame.time <= this.currentTime) {
                this.executeFrame(frame);
            } else {
                break;  // Frames are sorted, so we can stop
            }
        }
    }

    executeFrame(frame) {
        const { action, params } = frame;

        try {
            switch (action) {
                case 'draw_grid':
                    this.drawGrid(params);
                    break;
                case 'draw_axes':
                    this.drawAxes(params);
                    break;
                case 'draw_point':
                    this.drawPoint(params);
                    break;
                case 'draw_line':
                    this.drawLine(params);
                    break;
                case 'draw_curve':
                    this.drawCurve(params, frame.time);
                    break;
                case 'draw_circle':
                    this.drawCircle(params);
                    break;
                case 'mirror_curve':
                    this.mirrorCurve(params, frame.time);
                    break;
                case 'add_label':
                    this.addLabel(params);
                    break;
                case 'highlight_region':
                    this.highlightRegion(params);
                    break;
                case 'show_vectors':
                    this.showVectors(params);
                    break;
                case 'draw_trajectory':
                    this.drawTrajectory(params, frame.time);
                    break;
                default:
                    console.warn(`Unknown action: ${action}`);
            }
        } catch (error) {
            console.error(`Error executing frame action "${action}":`, error);
        }
    }

    // ===== ANIMATION PRIMITIVES =====

    drawGrid(params) {
        const { color = '#1a1a2e', step = 30, opacity = 0.3 } = params;

        this.ctx.save();
        this.ctx.strokeStyle = color;
        this.ctx.globalAlpha = opacity;
        this.ctx.lineWidth = 1;

        // Vertical lines
        for (let x = 0; x <= this.canvas.width; x += step) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }

        // Horizontal lines
        for (let y = 0; y <= this.canvas.height; y += step) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    drawAxes(params) {
        const {
            color = '#ffffff',
            width = 2,
            arrows = true,
            labels = {}
        } = params;

        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        this.ctx.save();
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = width;
        this.ctx.fillStyle = color;

        // X-axis
        this.ctx.beginPath();
        this.ctx.moveTo(0, centerY);
        this.ctx.lineTo(this.canvas.width, centerY);
        this.ctx.stroke();

        // Y-axis
        this.ctx.beginPath();
        this.ctx.moveTo(centerX, 0);
        this.ctx.lineTo(centerX, this.canvas.height);
        this.ctx.stroke();

        // Arrows
        if (arrows) {
            this.drawArrowHead(this.canvas.width - 10, centerY, 0, color);
            this.drawArrowHead(centerX, 10, Math.PI / 2, color);
        }

        // Labels
        if (labels.x) {
            this.ctx.font = '14px Inter';
            this.ctx.fillText(labels.x, this.canvas.width - 25, centerY + 20);
        }
        if (labels.y) {
            this.ctx.font = '14px Inter';
            this.ctx.fillText(labels.y, centerX + 10, 20);
        }

        this.ctx.restore();
    }

    drawArrowHead(x, y, angle, color) {
        const size = 10;
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.rotate(angle);
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        this.ctx.lineTo(-size, -size / 2);
        this.ctx.lineTo(-size, size / 2);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.restore();
    }

    drawPoint(params) {
        const { x, y, color = '#ff5555', radius = 5, label } = params;

        const canvasX = (x * 30) + this.canvas.width / 2;
        const canvasY = this.canvas.height / 2 - (y * 30);

        this.ctx.save();
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(canvasX, canvasY, radius, 0, Math.PI * 2);
        this.ctx.fill();

        if (label) {
            this.ctx.fillStyle = color;
            this.ctx.font = '12px Inter';
            this.ctx.fillText(label, canvasX + 10, canvasY - 10);
        }

        this.ctx.restore();
    }

    drawLine(params) {
        if (params.type === 'diagonal' && params.equation === 'y = x') {
            // Special case: y=x line
            const { color = '#ffaa00', width = 2, style = 'solid', dashArray = [10, 5] } = params;

            this.ctx.save();
            this.ctx.strokeStyle = color;
            this.ctx.lineWidth = width;

            if (style === 'dashed') {
                this.ctx.setLineDash(dashArray);
            }

            this.ctx.beginPath();
            this.ctx.moveTo(0, this.canvas.height);
            this.ctx.lineTo(this.canvas.width, 0);
            this.ctx.stroke();

            this.ctx.restore();
        } else {
            // Regular line between two points
            const { x1, y1, x2, y2, color = '#ffffff', width = 2, style = 'solid' } = params;

            const canvasX1 = (x1 * 30) + this.canvas.width / 2;
            const canvasY1 = this.canvas.height / 2 - (y1 * 30);
            const canvasX2 = (x2 * 30) + this.canvas.width / 2;
            const canvasY2 = this.canvas.height / 2 - (y2 * 30);

            this.ctx.save();
            this.ctx.strokeStyle = color;
            this.ctx.lineWidth = width;

            if (style === 'dashed') {
                this.ctx.setLineDash([10, 5]);
            }

            this.ctx.beginPath();
            this.ctx.moveTo(canvasX1, canvasY1);
            this.ctx.lineTo(canvasX2, canvasY2);
            this.ctx.stroke();

            this.ctx.restore();
        }
    }

    drawCurve(params, frameTime) {
        const {
            id,
            function: funcStr,
            range,
            color = '#00ff88',
            width = 3,
            animate = false,
            duration = 0
        } = params;

        const [startX, endX] = range;
        const step = (endX - startX) / 200;  // 200 points for smooth curve

        this.ctx.save();
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = width;
        this.ctx.beginPath();

        const points = [];

        for (let x = startX; x <= endX; x += step) {
            try {
                const y = eval(funcStr.replace(/x/g, `(${x})`));

                const canvasX = (x * 30) + this.canvas.width / 2;
                const canvasY = this.canvas.height / 2 - (y * 30);

                points.push({ x: canvasX, y: canvasY });
            } catch (e) {
                console.error('Error evaluating function:', e);
            }
        }

        // If animated, only draw portion based on time elapsed
        let drawPoints = points;
        if (animate && duration > 0) {
            const elapsed = this.currentTime - frameTime;
            const progress = Math.min(1, elapsed / duration);
            const numPoints = Math.floor(points.length * progress);
            drawPoints = points.slice(0, numPoints);
        }

        // Draw the curve
        if (drawPoints.length > 0) {
            this.ctx.moveTo(drawPoints[0].x, drawPoints[0].y);
            for (let i = 1; i < drawPoints.length; i++) {
                this.ctx.lineTo(drawPoints[i].x, drawPoints[i].y);
            }
            this.ctx.stroke();
        }

        // Store for potential mirroring
        if (id) {
            this.drawnObjects.set(id, { type: 'curve', points, color });
        }

        this.ctx.restore();
    }

    drawCircle(params) {
        const { x, y, radius, color, fill = false } = params;

        const canvasX = (x * 30) + this.canvas.width / 2;
        const canvasY = this.canvas.height / 2 - (y * 30);

        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(canvasX, canvasY, radius, 0, Math.PI * 2);

        if (fill) {
            this.ctx.fillStyle = color;
            this.ctx.fill();
        } else {
            this.ctx.strokeStyle = color;
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    mirrorCurve(params, frameTime) {
        const {
            sourceId,
            axis,
            resultId,
            resultColor = '#ff00ff',
            duration = 2000,
            easing = 'linear'
        } = params;

        const source = this.drawnObjects.get(sourceId);
        if (!source || source.type !== 'curve') {
            console.warn(`Source curve "${sourceId}" not found`);
            return;
        }

        // Calculate animation progress
        const elapsed = this.currentTime - frameTime;
        const progress = Math.min(1, elapsed / duration);

        // Apply easing
        const t = this.easeInOutCubic(progress);

        this.ctx.save();
        this.ctx.strokeStyle = resultColor;
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();

        const mirroredPoints = [];

        for (const point of source.points) {
            let mirroredX, mirroredY;

            if (axis === 'y=x') {
                // Reflect across y=x: swap x and y
                mirroredX = point.x + t * (point.y - point.x);
                mirroredY = point.y + t * (point.x - point.y);
            } else {
                // Default: vertical mirror
                const centerX = this.canvas.width / 2;
                mirroredX = point.x + t * (2 * centerX - 2 * point.x);
                mirroredY = point.y;
            }

            mirroredPoints.push({ x: mirroredX, y: mirroredY });
        }

        if (mirroredPoints.length > 0) {
            this.ctx.moveTo(mirroredPoints[0].x, mirroredPoints[0].y);
            for (let i = 1; i < mirroredPoints.length; i++) {
                this.ctx.lineTo(mirroredPoints[i].x, mirroredPoints[i].y);
            }
            this.ctx.stroke();
        }

        // Store mirrored curve
        if (resultId && progress >= 1) {
            this.drawnObjects.set(resultId, { type: 'curve', points: mirroredPoints, color: resultColor });
        }

        this.ctx.restore();
    }

    addLabel(params) {
        const {
            text,
            position,
            color = '#ffffff',
            fontSize = 16,
            fadeIn = 0
        } = params;

        const [x, y] = position;

        this.ctx.save();
        this.ctx.fillStyle = color;
        this.ctx.font = `${fontSize}px Inter`;
        this.ctx.textAlign = 'left';
        this.ctx.fillText(text, x, y);
        this.ctx.restore();
    }

    highlightRegion(params) {
        const {
            type,
            xRange,
            yRange,
            color = '#ff00ff',
            opacity = 0.1,
            label
        } = params;

        if (type === 'vertical_strip' && xRange) {
            const [x1, x2] = xRange;
            const canvasX1 = (x1 * 30) + this.canvas.width / 2;
            const canvasX2 = (x2 * 30) + this.canvas.width / 2;

            this.ctx.save();
            this.ctx.fillStyle = color;
            this.ctx.globalAlpha = opacity;
            this.ctx.fillRect(canvasX1, 0, canvasX2 - canvasX1, this.canvas.height);

            if (label) {
                this.ctx.globalAlpha = 1;
                this.ctx.fillStyle = color;
                this.ctx.font = '14px Inter';
                this.ctx.fillText(label, canvasX1 + 10, 30);
            }

            this.ctx.restore();
        }
    }

    showVectors(params) {
        const { vectors, color = '#00ffff', label } = params;

        this.ctx.save();
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2;

        for (const [x, y, dx, dy] of vectors) {
            const canvasX = (x * 30) + this.canvas.width / 2;
            const canvasY = this.canvas.height / 2 - (y * 30);
            const endX = canvasX + dx;
            const endY = canvasY - dy;

            // Draw vector line
            this.ctx.beginPath();
            this.ctx.moveTo(canvasX, canvasY);
            this.ctx.lineTo(endX, endY);
            this.ctx.stroke();

            // Draw arrowhead
            const angle = Math.atan2(-dy, dx);
            this.drawArrowHead(endX, endY, angle, color);
        }

        this.ctx.restore();
    }

    drawTrajectory(params, frameTime) {
        const { type, v0, angle, g, duration, color } = params;

        if (type === 'projectile') {
            const elapsed = this.currentTime - frameTime;
            const progress = Math.min(1, elapsed / duration);

            const angleRad = (angle * Math.PI) / 180;
            const v0x = v0 * Math.cos(angleRad);
            const v0y = v0 * Math.sin(angleRad);

            this.ctx.save();
            this.ctx.strokeStyle = color;
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();

            const numPoints = Math.floor(100 * progress);
            let firstPoint = true;

            for (let i = 0; i <= numPoints; i++) {
                const t = (i / 100) * (2 * v0y / g);  // Total flight time
                const x = v0x * t;
                const y = v0y * t - 0.5 * g * t * t;

                if (y < 0) break;  // Stop at ground

                const canvasX = (x * 3) + 50;
                const canvasY = this.canvas.height - 50 - (y * 3);

                if (firstPoint) {
                    this.ctx.moveTo(canvasX, canvasY);
                    firstPoint = false;
                } else {
                    this.ctx.lineTo(canvasX, canvasY);
                }
            }

            this.ctx.stroke();
            this.ctx.restore();
        }
    }

    // Easing function for smooth animations
    easeInOutCubic(t) {
        return t < 0.5
            ? 4 * t * t * t
            : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    updateNarration() {
        if (!this.script || !this.script.narration || !this.onNarrationUpdate) return;

        // Find the current narration segment
        for (let i = this.script.narration.length - 1; i >= 0; i--) {
            const segment = this.script.narration[i];
            if (this.currentTime >= segment.time) {
                this.onNarrationUpdate(segment, i);
                break;
            }
        }
    }
}
