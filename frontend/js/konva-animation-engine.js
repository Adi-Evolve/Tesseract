/**
 * TESSERACT KONVA ANIMATION ENGINE
 * Professional animation system using Konva.js for structured, organized simulations
 */

class KonvaAnimationEngine {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        // Konva stage and layer
        this.stage = null;
        this.mainLayer = null;
        this.backgroundLayer = null;
        
        // Animation data
        this.animationData = null;
        this.konvaObjects = new Map(); // id -> Konva object mapping
        
        // Playback state
        this.isPlaying = false;
        this.isPaused = false;
        this.currentFrameIndex = 0;
        this.currentTime = 0;
        this.startTime = null;
        
        // Animation configuration
        this.fps = 60;
        this.speed = 1.0;
        this.animationFrameId = null;
        
        // Callbacks
        this.onTimeUpdate = null;
        this.onComplete = null;
        this.onNarrationUpdate = null;
        
        this.initialize();
    }
    
    initialize() {
        // Clear container
        this.container.innerHTML = '';
        
        // Create Konva stage
        this.stage = new Konva.Stage({
            container: this.containerId,
            width: 600,
            height: 400
        });
        
        // Create layers
        this.backgroundLayer = new Konva.Layer();
        this.mainLayer = new Konva.Layer();
        
        this.stage.add(this.backgroundLayer);
        this.stage.add(this.mainLayer);
        
        // Draw background
        this.drawBackground();
        
        console.log('✅ Konva Animation Engine initialized');
    }
    
    drawBackground() {
        // Clear background layer
        this.backgroundLayer.destroyChildren();
        
        // Create gradient background
        const rect = new Konva.Rect({
            x: 0,
            y: 0,
            width: this.stage.width(),
            height: this.stage.height(),
            fillLinearGradientStartPoint: { x: 0, y: 0 },
            fillLinearGradientEndPoint: { x: this.stage.width(), y: this.stage.height() },
            fillLinearGradientColorStops: [0, '#0f0f1a', 1, '#1a0f1f']
        });
        
        this.backgroundLayer.add(rect);
        this.backgroundLayer.batchDraw();
    }
    
    loadAnimation(animationData) {
        console.log('🎬 Loading animation data...', animationData);
        
        this.animationData = animationData;
        this.currentFrameIndex = 0;
        this.currentTime = 0;
        this.isPlaying = false;
        this.isPaused = false;
        
        // Clear existing objects
        this.mainLayer.destroyChildren();
        this.konvaObjects.clear();
        
        // Create Konva objects for each animated object
        this.createKonvaObjects();
        
        // Render first frame
        this.renderFrame(0);
        
        console.log(`✅ Animation loaded: ${animationData.frames.length} frames, ${animationData.duration_ms}ms`);
    }
    
    createKonvaObjects() {
        console.log('🎨 Creating Konva objects...');
        
        if (!this.animationData.objects) {
            console.warn('No objects in animation data');
            return;
        }
        
        this.animationData.objects.forEach(objData => {
            // Check if this is a composite/specific object
            const visualType = objData.visual_type || objData.type;
            
            // Create specific objects based on visual_type
            if (this.isSpecialObject(visualType)) {
                this.createSpecialObject(objData);
                return;
            }
            
            let konvaObj = null;
            
            // Create appropriate Konva shape based on type
            switch (objData.type) {
                case 'circle':
                    konvaObj = new Konva.Circle({
                        id: objData.id,
                        radius: objData.size.width / 2,
                        fill: objData.color,
                        stroke: this.lightenColor(objData.color),
                        strokeWidth: 1,
                        opacity: 0,
                        shadowColor: objData.color,
                        shadowBlur: 10,
                        shadowOpacity: 0.5
                    });
                    break;
                    
                case 'rect':
                    konvaObj = new Konva.Rect({
                        id: objData.id,
                        width: objData.size.width,
                        height: objData.size.height,
                        fill: objData.color,
                        stroke: this.lightenColor(objData.color),
                        strokeWidth: 1,
                        opacity: 0,
                        cornerRadius: 4
                    });
                    break;
                    
                case 'text':
                    konvaObj = new Konva.Text({
                        id: objData.id,
                        text: objData.label || '',
                        fontSize: objData.size.height || 16,
                        fontFamily: 'Outfit, sans-serif',
                        fill: objData.color || '#ffffff',
                        opacity: 0,
                        align: 'center'
                    });
                    break;
                    
                case 'arrow':
                    konvaObj = new Konva.Arrow({
                        id: objData.id,
                        points: [0, 0, objData.size.width, 0],
                        pointerLength: 10,
                        pointerWidth: 10,
                        fill: objData.color,
                        stroke: objData.color,
                        strokeWidth: 2,
                        opacity: 0
                    });
                    break;
                    
                case 'line':
                    konvaObj = new Konva.Line({
                        id: objData.id,
                        points: [0, 0, objData.size.width, 0],
                        stroke: objData.color,
                        strokeWidth: 2,
                        opacity: 0,
                        lineCap: 'round',
                        lineJoin: 'round'
                    });
                    break;
                    
                case 'polygon':
                    // Create a regular polygon
                    const sides = objData.sides || 6;
                    const radius = objData.size.width / 2;
                    const points = [];
                    for (let i = 0; i < sides; i++) {
                        const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
                        points.push(radius * Math.cos(angle));
                        points.push(radius * Math.sin(angle));
                    }
                    konvaObj = new Konva.Line({
                        id: objData.id,
                        points: points,
                        fill: objData.color,
                        stroke: this.lightenColor(objData.color),
                        strokeWidth: 1,
                        closed: true,
                        opacity: 0
                    });
                    break;
                    
                default:
                    console.warn(`Unknown object type: ${objData.type}`);
                    return;
            }
            
            if (konvaObj) {
                // Add label if specified
                const group = new Konva.Group({
                    id: objData.id + '_group'
                });
                
                group.add(konvaObj);
                
                // Add text label if object has one (positioned to avoid overlaps)
                if (objData.label && objData.type !== 'text') {
                    // Calculate label position based on object type and size
                    let labelY = objData.size.height / 2 + 15;
                    let labelBg = true;
                    
                    // Adjust label position for larger objects
                    if (objData.size.height > 80) {
                        labelY = objData.size.height / 2 + 25;
                    }
                    
                    // Background for label (for better readability)
                    const labelText = new Konva.Text({
                        text: objData.label,
                        fontSize: 11,
                        fontFamily: 'Outfit, sans-serif',
                        fill: '#ffffff',
                        opacity: 0,
                        align: 'center',
                        y: labelY,
                        padding: 4,
                        shadowColor: '#000',
                        shadowBlur: 4,
                        shadowOpacity: 0.8
                    });
                    labelText.offsetX(labelText.width() / 2);
                    
                    // Add semi-transparent background
                    const labelBgRect = new Konva.Rect({
                        x: -labelText.width() / 2 - 4,
                        y: labelY - 2,
                        width: labelText.width() + 8,
                        height: labelText.height() + 4,
                        fill: 'rgba(0, 0, 0, 0.7)',
                        cornerRadius: 3,
                        opacity: 0
                    });
                    
                    group.add(labelBgRect);
                    group.add(labelText);
                }
                
                this.mainLayer.add(group);
                this.konvaObjects.set(objData.id, { shape: konvaObj, group: group });
                
                console.log(`✅ Created ${objData.type}: ${objData.id}`);
            }
        });
        
        this.mainLayer.batchDraw();
    }
    
    renderFrame(frameIndex) {
        if (!this.animationData || !this.animationData.frames[frameIndex]) {
            console.warn(`Frame ${frameIndex} not found`);
            return;
        }
        
        const frame = this.animationData.frames[frameIndex];
        
        // Update each object based on frame data
        frame.objects.forEach(objState => {
            const konvaRef = this.konvaObjects.get(objState.id);
            if (!konvaRef) {
                console.warn(`Object ${objState.id} not found`);
                return;
            }
            
            const { shape, group } = konvaRef;
            
            // Update position
            group.position({
                x: objState.x,
                y: objState.y
            });
            
            // Update transformation properties
            if (shape.opacity) shape.opacity(objState.opacity || 1);
            if (shape.scale) shape.scale({ x: objState.scale || 1, y: objState.scale || 1 });
            if (shape.rotation) shape.rotation(objState.rotation || 0);
            
            // Also update group properties
            group.opacity(objState.opacity || 1);
            group.scale({ x: objState.scale || 1, y: objState.scale || 1 });
            group.rotation(objState.rotation || 0);
            
            // Update size if changed (only for simple shapes)
            if (objState.width && objState.height && shape.className) {
                if (shape.className === 'Circle') {
                    shape.radius(objState.width / 2);
                } else if (shape.className === 'Rect') {
                    shape.width(objState.width);
                    shape.height(objState.height);
                }
            }
            
            // Update color if changed (only for shapes that support fill)
            if (objState.color && shape.fill && typeof shape.fill === 'function') {
                shape.fill(objState.color);
            }
            
            // Update text content if it's a text object
            if (objState.label && shape.className === 'Text') {
                shape.text(objState.label);
            }
        });
        
        this.mainLayer.batchDraw();
        this.currentFrameIndex = frameIndex;
        
        // Check for narration updates
        if (this.onNarrationUpdate && this.animationData.narration_sequence) {
            const narration = this.animationData.narration_sequence.find(
                n => Math.abs(n.time - frame.time_ms) < 100
            );
            if (narration) {
                this.onNarrationUpdate(narration.text);
            }
        }
        
        // Update time callback
        if (this.onTimeUpdate) {
            this.onTimeUpdate(frame.time_ms, this.animationData.duration_ms);
        }
    }
    
    play() {
        if (!this.animationData) {
            console.warn('No animation loaded');
            return;
        }
        
        this.isPlaying = true;
        this.isPaused = false;
        this.startTime = performance.now() - this.currentTime;
        
        this.animate();
        
        console.log('▶️ Playing animation');
    }
    
    animate() {
        if (!this.isPlaying) return;
        
        const elapsed = (performance.now() - this.startTime) * this.speed;
        this.currentTime = elapsed;
        
        // Find the frame to render based on current time
        const frameIndex = Math.floor((elapsed / this.animationData.duration_ms) * this.animationData.frames.length);
        
        if (frameIndex >= this.animationData.frames.length) {
            // Animation complete
            this.isPlaying = false;
            this.currentFrameIndex = this.animationData.frames.length - 1;
            this.renderFrame(this.currentFrameIndex);
            
            if (this.onComplete) {
                this.onComplete();
            }
            
            console.log('⏹️ Animation complete');
            return;
        }
        
        // Render current frame
        if (frameIndex !== this.currentFrameIndex) {
            this.renderFrame(frameIndex);
        }
        
        // Continue animation loop
        this.animationFrameId = requestAnimationFrame(() => this.animate());
    }
    
    pause() {
        this.isPlaying = false;
        this.isPaused = true;
        
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }
        
        console.log('⏸️ Animation paused');
    }
    
    reset() {
        this.pause();
        this.currentFrameIndex = 0;
        this.currentTime = 0;
        
        if (this.animationData) {
            this.renderFrame(0);
        }
        
        console.log('⏮️ Animation reset');
    }
    
    stop() {
        this.reset();
        console.log('⏹️ Animation stopped');
    }
    
    setSpeed(speed) {
        this.speed = speed;
        console.log(`⚡ Speed set to ${speed}x`);
    }
    
    seekToFrame(frameIndex) {
        if (!this.animationData) return;
        
        const wasPlaying = this.isPlaying;
        this.pause();
        
        const clampedIndex = Math.max(0, Math.min(frameIndex, this.animationData.frames.length - 1));
        this.renderFrame(clampedIndex);
        this.currentTime = (clampedIndex / this.animationData.frames.length) * this.animationData.duration_ms;
        
        if (wasPlaying) {
            this.play();
        }
    }
    
    seekToTime(timeMs) {
        if (!this.animationData) return;
        
        const frameIndex = Math.floor((timeMs / this.animationData.duration_ms) * this.animationData.frames.length);
        this.seekToFrame(frameIndex);
    }
    
    nextFrame() {
        if (!this.animationData) return;
        
        const nextIndex = Math.min(this.currentFrameIndex + 1, this.animationData.frames.length - 1);
        this.seekToFrame(nextIndex);
    }
    
    prevFrame() {
        if (!this.animationData) return;
        
        const prevIndex = Math.max(this.currentFrameIndex - 1, 0);
        this.seekToFrame(prevIndex);
    }
    
    clear() {
        this.mainLayer.destroyChildren();
        this.konvaObjects.clear();
        this.mainLayer.batchDraw();
        
        console.log('🧹 Stage cleared');
    }
    
    destroy() {
        this.pause();
        this.clear();
        this.stage.destroy();
        
        console.log('💥 Engine destroyed');
    }
    
    // ==========================================
    // SPECIAL OBJECT RENDERING
    // ==========================================
    
    isSpecialObject(visualType) {
        const specialTypes = ['earth', 'ball', 'sun', 'leaf', 'car', 'person', 'molecule', 'atom', 
                            'battery', 'bulb', 'electron', 'ground', 'tree', 'cloud', 'water', 
                            'chloroplast', 'apple', 'planet', 'star', 'rocket', 'coin', 'dice'];
        return specialTypes.includes(visualType.toLowerCase());
    }
    
    createSpecialObject(objData) {
        const visualType = (objData.visual_type || objData.type).toLowerCase();
        const group = new Konva.Group({
            id: objData.id + '_group',
            opacity: 0
        });
        
        let mainShape = null;
        
        switch (visualType) {
            case 'earth':
            case 'planet':
                mainShape = this.createEarth(objData);
                break;
            case 'sun':
            case 'star':
                mainShape = this.createSun(objData);
                break;
            case 'ball':
            case 'apple':
                mainShape = this.createBall(objData);
                break;
            case 'leaf':
                mainShape = this.createLeaf(objData);
                break;
            case 'ground':
                mainShape = this.createGround(objData);
                break;
            case 'tree':
                mainShape = this.createTree(objData);
                break;
            case 'car':
                mainShape = this.createCar(objData);
                break;
            case 'molecule':
            case 'atom':
                mainShape = this.createMolecule(objData);
                break;
            case 'electron':
                mainShape = this.createElectron(objData);
                break;
            case 'battery':
                mainShape = this.createBattery(objData);
                break;
            case 'bulb':
                mainShape = this.createBulb(objData);
                break;
            case 'water':
                mainShape = this.createWater(objData);
                break;
            case 'rocket':
                mainShape = this.createRocket(objData);
                break;
            case 'coin':
            case 'dice':
                mainShape = this.createBall(objData);
                break;
            default:
                console.warn(`Unknown visual type: ${visualType}`);
                return;
        }
        
        if (mainShape) {
            group.add(mainShape);
            
            // Add label if specified (with better positioning and background)
            if (objData.label) {
                // Calculate label position to avoid overlaps
                let labelY = objData.size.height / 2 + 15;
                
                // Adjust for larger objects
                if (objData.size.height > 80) {
                    labelY = objData.size.height / 2 + 25;
                }
                
                // Create label text
                const labelText = new Konva.Text({
                    text: objData.label,
                    fontSize: 11,
                    fontFamily: 'Outfit, sans-serif',
                    fill: '#ffffff',
                    align: 'center',
                    y: labelY,
                    padding: 3,
                    shadowColor: '#000',
                    shadowBlur: 6,
                    shadowOpacity: 0.9
                });
                labelText.offsetX(labelText.width() / 2);
                
                // Add semi-transparent background for readability
                const labelBg = new Konva.Rect({
                    x: -labelText.width() / 2 - 5,
                    y: labelY - 2,
                    width: labelText.width() + 10,
                    height: labelText.height() + 4,
                    fill: 'rgba(0, 0, 0, 0.75)',
                    cornerRadius: 4
                });
                
                group.add(labelBg);
                group.add(labelText);
            }
            
            this.mainLayer.add(group);
            this.konvaObjects.set(objData.id, { shape: mainShape, group: group });
            console.log(`✅ Created special object: ${visualType} (${objData.id})`);
        }
    }
    
    createEarth(objData) {
        const radius = objData.size.width / 2;
        const earth = new Konva.Group();
        
        // Main sphere
        const sphere = new Konva.Circle({
            radius: radius,
            fillRadialGradientStartPoint: { x: -radius/3, y: -radius/3 },
            fillRadialGradientStartRadius: 0,
            fillRadialGradientEndPoint: { x: 0, y: 0 },
            fillRadialGradientEndRadius: radius,
            fillRadialGradientColorStops: [0, '#5AB9EA', 0.5, '#4A90E2', 1, '#2E5C8A'],
            stroke: '#87CEEB',
            strokeWidth: 2,
            shadowColor: objData.color || '#4A90E2',
            shadowBlur: 20,
            shadowOpacity: 0.6
        });
        
        // Continents (simple landmasses)
        const land1 = new Konva.Shape({
            sceneFunc: function(context, shape) {
                context.beginPath();
                context.moveTo(-radius/2, -radius/4);
                context.quadraticCurveTo(-radius/3, -radius/3, 0, -radius/4);
                context.quadraticCurveTo(radius/3, -radius/5, radius/2, 0);
                context.quadraticCurveTo(radius/3, radius/4, 0, radius/3);
                context.quadraticCurveTo(-radius/2, radius/4, -radius/2, -radius/4);
                context.closePath();
                context.fillStrokeShape(shape);
            },
            fill: '#7CB342',
            opacity: 0.8
        });
        
        earth.add(sphere);
        earth.add(land1);
        
        return earth;
    }
    
    createSun(objData) {
        const radius = objData.size.width / 2;
        const sun = new Konva.Group();
        
        // Glow
        const glow = new Konva.Circle({
            radius: radius * 1.3,
            fillRadialGradientStartPoint: { x: 0, y: 0 },
            fillRadialGradientStartRadius: 0,
            fillRadialGradientEndPoint: { x: 0, y: 0 },
            fillRadialGradientEndRadius: radius * 1.3,
            fillRadialGradientColorStops: [0, 'rgba(255,223,0,0.3)', 0.5, 'rgba(255,223,0,0.1)', 1, 'rgba(255,223,0,0)']
        });
        
        // Main sphere
        const sphere = new Konva.Circle({
            radius: radius,
            fillRadialGradientStartPoint: { x: -radius/4, y: -radius/4 },
            fillRadialGradientStartRadius: 0,
            fillRadialGradientEndPoint: { x: 0, y: 0 },
            fillRadialGradientEndRadius: radius,
            fillRadialGradientColorStops: [0, '#FFEB3B', 0.6, '#FFC107', 1, '#FF9800'],
            shadowColor: '#FFEB3B',
            shadowBlur: 30,
            shadowOpacity: 0.8
        });
        
        sun.add(glow);
        sun.add(sphere);
        
        return sun;
    }
    
    createBall(objData) {
        const radius = objData.size.width / 2;
        return new Konva.Circle({
            radius: radius,
            fillRadialGradientStartPoint: { x: -radius/3, y: -radius/3 },
            fillRadialGradientStartRadius: 0,
            fillRadialGradientEndPoint: { x: 0, y: 0 },
            fillRadialGradientEndRadius: radius,
            fillRadialGradientColorStops: [0, this.lightenColor(objData.color), 0.7, objData.color, 1, this.darkenColor(objData.color)],
            stroke: this.darkenColor(objData.color),
            strokeWidth: 2,
            shadowColor: objData.color,
            shadowBlur: 10,
            shadowOpacity: 0.5
        });
    }
    
    createLeaf(objData) {
        const width = objData.size.width;
        const height = objData.size.height;
        
        return new Konva.Shape({
            sceneFunc: function(context, shape) {
                context.beginPath();
                context.moveTo(0, -height/2);
                context.quadraticCurveTo(width/2, -height/4, width/3, 0);
                context.quadraticCurveTo(width/2, height/4, 0, height/2);
                context.quadraticCurveTo(-width/2, height/4, -width/3, 0);
                context.quadraticCurveTo(-width/2, -height/4, 0, -height/2);
                context.closePath();
                context.fillStrokeShape(shape);
            },
            fill: objData.color || '#7CB342',
            stroke: '#558B2F',
            strokeWidth: 2,
            shadowColor: '#7CB342',
            shadowBlur: 8
        });
    }
    
    createGround(objData) {
        return new Konva.Rect({
            width: objData.size.width,
            height: objData.size.height,
            fillLinearGradientStartPoint: { x: 0, y: 0 },
            fillLinearGradientEndPoint: { x: 0, y: objData.size.height },
            fillLinearGradientColorStops: [0, objData.color || '#8D6E63', 1, this.darkenColor(objData.color || '#8D6E63')],
            stroke: '#5D4037',
            strokeWidth: 2
        });
    }
    
    createTree(objData) {
        const tree = new Konva.Group();
        const width = objData.size.width;
        const height = objData.size.height;
        
        // Trunk
        const trunk = new Konva.Rect({
            x: -width * 0.15,
            y: height * 0.3,
            width: width * 0.3,
            height: height * 0.7,
            fill: '#8D6E63',
            stroke: '#5D4037',
            strokeWidth: 1
        });
        
        // Foliage
        const foliage = new Konva.Circle({
            y: -height * 0.1,
            radius: width / 2,
            fill: '#7CB342',
            stroke: '#558B2F',
            strokeWidth: 2
        });
        
        tree.add(trunk);
        tree.add(foliage);
        
        return tree;
    }
    
    createCar(objData) {
        const car = new Konva.Group();
        const width = objData.size.width;
        const height = objData.size.height;
        
        // Body
        const body = new Konva.Rect({
            x: -width/2,
            y: -height/3,
            width: width,
            height: height * 0.6,
            fill: objData.color || '#E53935',
            stroke: this.darkenColor(objData.color || '#E53935'),
            strokeWidth: 2,
            cornerRadius: 5
        });
        
        // Windows
        const window1 = new Konva.Rect({
            x: -width/3,
            y: -height/4,
            width: width * 0.25,
            height: height * 0.3,
            fill: '#90CAF9',
            stroke: '#42A5F5',
            strokeWidth: 1
        });
        
        // Wheels
        const wheel1 = new Konva.Circle({
            x: -width/3,
            y: height/3,
            radius: height * 0.25,
            fill: '#424242',
            stroke: '#212121',
            strokeWidth: 2
        });
        
        const wheel2 = new Konva.Circle({
            x: width/3,
            y: height/3,
            radius: height * 0.25,
            fill: '#424242',
            stroke: '#212121',
            strokeWidth: 2
        });
        
        car.add(body);
        car.add(window1);
        car.add(wheel1);
        car.add(wheel2);
        
        return car;
    }
    
    createMolecule(objData) {
        const molecule = new Konva.Group();
        const radius = objData.size.width / 4;
        
        // Center atom
        const center = new Konva.Circle({
            radius: radius,
            fill: objData.color || '#4CAF50',
            stroke: this.lightenColor(objData.color || '#4CAF50'),
            strokeWidth: 2,
            shadowColor: objData.color,
            shadowBlur: 10
        });
        
        // Surrounding atoms
        const angles = [0, 120, 240];
        angles.forEach(angle => {
            const rad = angle * Math.PI / 180;
            const distance = radius * 2.5;
            const x = Math.cos(rad) * distance;
            const y = Math.sin(rad) * distance;
            
            // Bond line
            const bond = new Konva.Line({
                points: [0, 0, x, y],
                stroke: '#757575',
                strokeWidth: 2
            });
            
            // Atom
            const atom = new Konva.Circle({
                x: x,
                y: y,
                radius: radius * 0.7,
                fill: this.lightenColor(objData.color || '#4CAF50'),
                stroke: '#fff',
                strokeWidth: 1,
                shadowColor: objData.color,
                shadowBlur: 5
            });
            
            molecule.add(bond);
            molecule.add(atom);
        });
        
        molecule.add(center);
        
        return molecule;
    }
    
    createElectron(objData) {
        const radius = objData.size.width / 2;
        return new Konva.Circle({
            radius: radius,
            fill: objData.color || '#2196F3',
            stroke: '#fff',
            strokeWidth: 1,
            shadowColor: objData.color || '#2196F3',
            shadowBlur: 15,
            shadowOpacity: 0.8
        });
    }
    
    createBulb(objData) {
        const bulb = new Konva.Group();
        const radius = objData.size.width / 2;
        
        // Glass bulb
        const glass = new Konva.Circle({
            radius: radius,
            fill: '#FFF9C4',
            stroke: '#FBC02D',
            strokeWidth: 2,
            opacity: 0.9
        });
        
        // Filament
        const filament = new Konva.Line({
            points: [0, -radius/2, -radius/4, 0, radius/4, 0, 0, radius/2],
            stroke: '#FF6F00',
            strokeWidth: 3,
            lineCap: 'round'
        });
        
        bulb.add(glass);
        bulb.add(filament);
        
        return bulb;
    }
    
    createWater(objData) {
        const radius = objData.size.width / 2;
        return new Konva.Circle({
            radius: radius,
            fillRadialGradientStartPoint: { x: -radius/3, y: -radius/3 },
            fillRadialGradientStartRadius: 0,
            fillRadialGradientEndPoint: { x: 0, y: 0 },
            fillRadialGradientEndRadius: radius,
            fillRadialGradientColorStops: [0, '#E3F2FD', 0.5, '#90CAF9', 1, '#42A5F5'],
            stroke: '#2196F3',
            strokeWidth: 1,
            shadowColor: '#2196F3',
            shadowBlur: 8,
            opacity: 0.8
        });
    }
    
    createBattery(objData) {
        const battery = new Konva.Group();
        const width = objData.size.width;
        const height = objData.size.height;
        
        // Battery body
        const body = new Konva.Rect({
            x: -width/2,
            y: -height/2,
            width: width,
            height: height,
            fillLinearGradientStartPoint: { x: 0, y: -height/2 },
            fillLinearGradientEndPoint: { x: 0, y: height/2 },
            fillLinearGradientColorStops: [0, '#424242', 0.5, '#616161', 1, '#424242'],
            stroke: '#212121',
            strokeWidth: 2,
            cornerRadius: 3
        });
        
        // Positive terminal
        const positive = new Konva.Rect({
            x: width/3,
            y: -height/2 - 5,
            width: width/6,
            height: 8,
            fill: '#E57373',
            stroke: '#D32F2F',
            strokeWidth: 1
        });
        
        // Negative terminal
        const negative = new Konva.Rect({
            x: -width/3 - width/12,
            y: -height/2 - 5,
            width: width/6,
            height: 8,
            fill: '#64B5F6',
            stroke: '#1976D2',
            strokeWidth: 1
        });
        
        // Plus sign
        const plus = new Konva.Text({
            x: width/3 - 8,
            y: -height/4,
            text: '+',
            fontSize: 16,
            fill: '#E57373',
            fontStyle: 'bold'
        });
        
        // Minus sign
        const minus = new Konva.Text({
            x: -width/3 - 8,
            y: -height/4,
            text: '−',
            fontSize: 16,
            fill: '#64B5F6',
            fontStyle: 'bold'
        });
        
        battery.add(body);
        battery.add(positive);
        battery.add(negative);
        battery.add(plus);
        battery.add(minus);
        
        return battery;
    }
    
    createRocket(objData) {
        const rocket = new Konva.Group();
        const width = objData.size.width;
        const height = objData.size.height;
        
        // Body
        const body = new Konva.Rect({
            x: -width/3,
            y: -height/2,
            width: width * 0.66,
            height: height * 0.7,
            fillLinearGradientStartPoint: { x: 0, y: 0 },
            fillLinearGradientEndPoint: { x: width * 0.66, y: 0 },
            fillLinearGradientColorStops: [0, '#BDBDBD', 0.5, '#E0E0E0', 1, '#BDBDBD'],
            stroke: '#757575',
            strokeWidth: 2
        });
        
        // Nose cone
        const nose = new Konva.Line({
            points: [-width/3, -height/2, 0, -height/2 - height * 0.3, width/3, -height/2],
            closed: true,
            fill: '#EF5350',
            stroke: '#C62828',
            strokeWidth: 2
        });
        
        // Window
        const window = new Konva.Circle({
            y: -height/4,
            radius: width/6,
            fill: '#90CAF9',
            stroke: '#1976D2',
            strokeWidth: 2
        });
        
        // Fins
        const finLeft = new Konva.Line({
            points: [-width/3, height * 0.2, -width * 0.6, height * 0.4, -width/3, height * 0.2],
            closed: true,
            fill: '#FF5722',
            stroke: '#D84315',
            strokeWidth: 1
        });
        
        const finRight = new Konva.Line({
            points: [width/3, height * 0.2, width * 0.6, height * 0.4, width/3, height * 0.2],
            closed: true,
            fill: '#FF5722',
            stroke: '#D84315',
            strokeWidth: 1
        });
        
        // Flames (will be animated)
        const flame = new Konva.Line({
            points: [-width/6, height * 0.2, -width/4, height * 0.5, 0, height * 0.3, width/4, height * 0.5, width/6, height * 0.2],
            closed: true,
            fillLinearGradientStartPoint: { x: 0, y: height * 0.2 },
            fillLinearGradientEndPoint: { x: 0, y: height * 0.5 },
            fillLinearGradientColorStops: [0, '#FFF59D', 0.5, '#FFB74D', 1, '#FF5722'],
            opacity: 0.8
        });
        
        rocket.add(body);
        rocket.add(nose);
        rocket.add(window);
        rocket.add(finLeft);
        rocket.add(finRight);
        rocket.add(flame);
        
        return rocket;
    }
    
    // ==========================================
    // UTILITY FUNCTIONS
    // ==========================================
    
    darkenColor(hex) {
        const rgb = this.hexToRgb(hex);
        if (!rgb) return hex;
        
        const factor = 0.7;
        const r = Math.floor(rgb.r * factor);
        const g = Math.floor(rgb.g * factor);
        const b = Math.floor(rgb.b * factor);
        
        return `rgb(${r}, ${g}, ${b})`;
    }
    
    // Utility functions
    lightenColor(hex) {
        // Convert hex to RGB and lighten
        const rgb = this.hexToRgb(hex);
        if (!rgb) return hex;
        
        const factor = 1.3;
        const r = Math.min(255, Math.floor(rgb.r * factor));
        const g = Math.min(255, Math.floor(rgb.g * factor));
        const b = Math.min(255, Math.floor(rgb.b * factor));
        
        return `rgb(${r}, ${g}, ${b})`;
    }
    
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = KonvaAnimationEngine;
}
