// Tesseract Pixel Renderer - LED Matrix Style
// Simple, clear, educational animations

class PixelRenderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        // High-resolution LED Matrix - UPGRADED
        this.gridWidth = 320;   // Doubled from 160
        this.gridHeight = 160;  // Doubled from 80
        this.pixelSize = 4;     // Smaller pixels for higher density
        this.pixelGap = 1;      // Minimal gap

        this.resize();
        window.addEventListener('resize', () => this.resize());

        console.log('✅ Pixel Renderer initialized (320×160 HD LED Matrix)');
    }

    resize() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;

        // Calculate pixel size to fit screen
        const maxPixelWidth = (this.canvas.width - 40) / this.gridWidth;
        const maxPixelHeight = (this.canvas.height - 40) / this.gridHeight;
        this.pixelSize = Math.floor(Math.min(maxPixelWidth, maxPixelHeight, 16));
        this.pixelGap = Math.max(1, Math.floor(this.pixelSize / 6));

        this.offsetX = (this.canvas.width - (this.gridWidth * (this.pixelSize + this.pixelGap))) / 2;
        this.offsetY = (this.canvas.height - (this.gridHeight * (this.pixelSize + this.pixelGap))) / 2;
    }

    clear() {
        // Dark background like LED panel
        this.ctx.fillStyle = '#0a0a0a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw grid (OFF LEDs)
        this.ctx.fillStyle = '#111111';
        for (let x = 0; x < this.gridWidth; x++) {
            for (let y = 0; y < this.gridHeight; y++) {
                this.drawPixel(x, y, '#111111', 0.3);
            }
        }
    }

    drawFrame(frame) {
        console.log('🖼️ PixelRenderer.drawFrame called:', frame);
        this.clear();

        if (!frame || !frame.pixels) {
            console.warn('⚠️ Frame has no pixels!', frame);
            return;
        }

        console.log(`✅ Drawing ${frame.pixels.length} pixels`);

        // Draw all lit pixels
        frame.pixels.forEach((pixel, index) => {
            // Handle both array [x, y, color] and object {x, y, color} formats
            let x, y, color;
            if (Array.isArray(pixel)) {
                [x, y, color] = pixel;
            } else {
                x = pixel.x;
                y = pixel.y;
                color = pixel.color;
            }
            
            if (index < 5) { // Log first 5 pixels
                console.log(`  Pixel ${index}: x=${x}, y=${y}, color=${color}`);
            }
            
            this.drawPixel(x, y, color, 1.0);
        });

        console.log('✅ Done drawing pixels');

        // Draw description
        if (frame.description) {
            this.ctx.save();
            this.ctx.fillStyle = '#00d4ff';
            this.ctx.font = '14px monospace';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(frame.description, this.canvas.width / 2, this.canvas.height - 10);
            this.ctx.restore();
        }
        
        // Draw text overlay if present (formulas, labels)
        if (frame.overlay_text && frame.overlay_text.trim()) {
            this.ctx.save();
            
            // Semi-transparent background
            const padding = 15;
            const textMetrics = this.ctx.measureText(frame.overlay_text);
            const boxWidth = Math.min(textMetrics.width + padding * 2, this.canvas.width - 40);
            const boxHeight = 40;
            const boxX = (this.canvas.width - boxWidth) / 2;
            const boxY = 20;
            
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            this.ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
            
            // Border glow
            this.ctx.strokeStyle = '#00d4ff';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
            
            // Text
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = 'bold 18px Outfit, sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(frame.overlay_text, this.canvas.width / 2, boxY + boxHeight / 2);
            
            this.ctx.restore();
        }
    }

    drawPixel(gridX, gridY, color, brightness = 1.0) {
        if (gridX < 0 || gridX >= this.gridWidth || gridY < 0 || gridY >= this.gridHeight) {
            return; // Out of bounds
        }

        const x = this.offsetX + gridX * (this.pixelSize + this.pixelGap);
        const y = this.offsetY + gridY * (this.pixelSize + this.pixelGap);

        // LED glow effect
        this.ctx.save();

        if (brightness > 0.5) {
            // Glow
            const glow = this.ctx.createRadialGradient(
                x + this.pixelSize / 2, y + this.pixelSize / 2, 0,
                x + this.pixelSize / 2, y + this.pixelSize / 2, this.pixelSize
            );
            glow.addColorStop(0, this.adjustBrightness(color, brightness));
            glow.addColorStop(0.5, this.adjustBrightness(color, brightness * 0.6));
            glow.addColorStop(1, 'rgba(0,0,0,0)');
            this.ctx.fillStyle = glow;
            this.ctx.fillRect(x - 2, y - 2, this.pixelSize + 4, this.pixelSize + 4);
        }

        // LED pixel
        this.ctx.fillStyle = this.adjustBrightness(color, brightness);
        this.ctx.fillRect(x, y, this.pixelSize, this.pixelSize);

        // Highlight (makes it look 3D)
        if (brightness > 0.5) {
            this.ctx.fillStyle = `rgba(255, 255, 255, ${brightness * 0.3})`;
            this.ctx.fillRect(x, y, this.pixelSize / 2, this.pixelSize / 2);
        }

        this.ctx.restore();
    }

    adjustBrightness(color, brightness) {
        // Handle RGB array format [r, g, b] from server
        if (Array.isArray(color)) {
            const [r, g, b] = color;
            const adjustedR = Math.floor(r * brightness);
            const adjustedG = Math.floor(g * brightness);
            const adjustedB = Math.floor(b * brightness);
            return `rgb(${adjustedR}, ${adjustedG}, ${adjustedB})`;
        }
        
        // Convert named colors to hex first
        const colorMap = {
            'cyan': '#00ffff',
            'lime': '#00ff00',
            'yellow': '#ffff00',
            'white': '#ffffff',
            'red': '#ff0000',
            'blue': '#0000ff',
            'green': '#00ff00',
            'gray': '#888888',
            'grey': '#888888',
            'orange': '#ffa500',
            'purple': '#800080',
            'pink': '#ffc0cb',
            'magenta': '#ff00ff'
        };

        let hexColor = colorMap[color.toLowerCase()] || color;

        // Parse hex color
        const hex = hexColor.replace('#', '');
        let r, g, b;

        if (hex.length === 3) {
            r = parseInt(hex[0] + hex[0], 16);
            g = parseInt(hex[1] + hex[1], 16);
            b = parseInt(hex[2] + hex[2], 16);
        } else if (hex.length === 6) {
            r = parseInt(hex.substr(0, 2), 16);
            g = parseInt(hex.substr(2, 2), 16);
            b = parseInt(hex.substr(4, 2), 16);
        } else {
            // Fallback for invalid colors
            return color;
        }

        // Adjust brightness
        r = Math.floor(r * brightness);
        g = Math.floor(g * brightness);
        b = Math.floor(b * brightness);

        return `rgb(${r}, ${g}, ${b})`;
    }

    getColorName(hex) {
        const colors = {
            '#00d4ff': 'cyan',
            '#00ff88': 'green',
            '#4169e1': 'blue',
            '#ff0000': 'red',
            '#ffff00': 'yellow',
            '#ffffff': 'white',
            '#888888': 'gray',
            '#00ffff': 'cyan',
            '#00ff00': 'lime'
        };
        return colors[hex.toLowerCase()] || hex;
    }
}

// Color presets for easy access
const LED_COLORS = {
    red: '#ff0000',
    green: '#00ff00',
    blue: '#0000ff',
    yellow: '#ffff00',
    cyan: '#00ffff',
    magenta: '#ff00ff',
    white: '#ffffff',
    orange: '#ff8800',
    lime: '#88ff00',
    pink: '#ff0088',
    purple: '#8800ff',
    gray: '#888888'
};

window.PixelRenderer = PixelRenderer;
window.LED_COLORS = LED_COLORS;
