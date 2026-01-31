/**
 * Asset Library & Motion Physics System
 * Combines pre-made SVG assets with physics-based movement
 */

const ASSET_LIBRARY = {
    // Natural objects
    earth: { svg: 'assets/svg/earth.svg', width: 80, height: 80, anchor: [0.5, 0.5] },
    sun: { svg: 'assets/svg/sun.svg', width: 80, height: 80, anchor: [0.5, 0.5] },
    water_drop: { svg: 'assets/svg/water_drop.svg', width: 40, height: 40, anchor: [0.5, 0] },
    tree: { svg: 'assets/svg/tree.svg', width: 120, height: 150, anchor: [0.5, 1] },
    ground: { svg: 'assets/svg/ground.svg', width: 200, height: 50, anchor: [0.5, 0] },
    cloud: { svg: 'assets/svg/cloud.svg', width: 100, height: 60, anchor: [0.5, 0.5] },
    
    // Characters & Objects
    person: { svg: 'assets/svg/person.svg', width: 60, height: 100, anchor: [0.5, 1] },
    car: { svg: 'assets/svg/car.svg', width: 100, height: 60, anchor: [0.5, 0.5] },
    house: { svg: 'assets/svg/house.svg', width: 80, height: 80, anchor: [0.5, 1] },
    ball: { svg: 'assets/svg/ball.svg', width: 50, height: 50, anchor: [0.5, 0.5] },
    lightbulb: { svg: 'assets/svg/lightbulb.svg', width: 60, height: 80, anchor: [0.5, 1] },
};

// Physics motion presets for realistic movement
const MOTION_PHYSICS = {
    // Gravity-based motion
    gravity: {
        name: 'Projectile Motion',
        calculate: (t, params) => {
            const { startX, startY, velocityX, velocityY, gravity = 9.8 } = params;
            const scale = params.scale || 10; // pixels per meter
            return {
                x: startX + velocityX * t * scale,
                y: startY + velocityY * t * scale + 0.5 * gravity * t * t * scale
            };
        }
    },
    
    // Circular orbit
    orbit: {
        name: 'Circular Orbit',
        calculate: (t, params) => {
            const { centerX, centerY, radius, speed = 1, startAngle = 0 } = params;
            const angle = startAngle + speed * t;
            return {
                x: centerX + radius * Math.cos(angle),
                y: centerY + radius * Math.sin(angle)
            };
        }
    },
    
    // Pendulum swing
    pendulum: {
        name: 'Pendulum Motion',
        calculate: (t, params) => {
            const { pivotX, pivotY, length, amplitude = 0.5, frequency = 1 } = params;
            const angle = amplitude * Math.sin(2 * Math.PI * frequency * t);
            return {
                x: pivotX + length * Math.sin(angle),
                y: pivotY + length * Math.cos(angle)
            };
        }
    },
    
    // Spring oscillation
    spring: {
        name: 'Spring Motion',
        calculate: (t, params) => {
            const { startX, startY, endX, endY, stiffness = 2, damping = 0.3 } = params;
            const oscillation = Math.exp(-damping * t) * Math.cos(stiffness * t);
            return {
                x: endX + (startX - endX) * oscillation,
                y: endY + (startY - endY) * oscillation
            };
        }
    },
    
    // Wave motion (for water)
    wave: {
        name: 'Wave Motion',
        calculate: (t, params) => {
            const { baseX, baseY, amplitude = 20, frequency = 2, phase = 0 } = params;
            return {
                x: baseX,
                y: baseY + amplitude * Math.sin(2 * Math.PI * frequency * t + phase)
            };
        }
    },
    
    // Bezier curve path
    bezier: {
        name: 'Bezier Curve',
        calculate: (t, params) => {
            const { p0, p1, p2, p3 } = params;
            const u = 1 - t;
            const tt = t * t;
            const uu = u * u;
            const uuu = uu * u;
            const ttt = tt * t;
            
            return {
                x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
                y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y
            };
        }
    }
};

// Enhanced easing functions
const EASING = {
    linear: t => t,
    easeInOut: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
    easeIn: t => t * t,
    easeOut: t => t * (2 - t),
    bounce: t => {
        if (t < 1/2.75) return 7.5625 * t * t;
        if (t < 2/2.75) return 7.5625 * (t -= 1.5/2.75) * t + 0.75;
        if (t < 2.5/2.75) return 7.5625 * (t -= 2.25/2.75) * t + 0.9375;
        return 7.5625 * (t -= 2.625/2.75) * t + 0.984375;
    },
    elastic: t => {
        if (t === 0 || t === 1) return t;
        return Math.pow(2, -10 * t) * Math.sin((t - 0.075) * (2 * Math.PI) / 0.3) + 1;
    }
};

// Asset recommendation based on concept keywords
const ASSET_MATCHER = {
    // Keywords to asset mappings
    patterns: [
        { keywords: ['earth', 'planet', 'world', 'globe'], asset: 'earth' },
        { keywords: ['sun', 'star', 'solar'], asset: 'sun' },
        { keywords: ['person', 'human', 'people', 'man', 'woman'], asset: 'person' },
        { keywords: ['water', 'drop', 'rain', 'liquid'], asset: 'water_drop' },
        { keywords: ['tree', 'plant', 'forest'], asset: 'tree' },
        { keywords: ['ground', 'floor', 'terrain', 'surface'], asset: 'ground' },
        { keywords: ['car', 'vehicle', 'automobile'], asset: 'car' },
        { keywords: ['house', 'building', 'home'], asset: 'house' },
        { keywords: ['ball', 'sphere', 'round'], asset: 'ball' },
        { keywords: ['cloud', 'sky'], asset: 'cloud' },
        { keywords: ['light', 'bulb', 'idea', 'lamp'], asset: 'lightbulb' }
    ],
    
    match: function(description) {
        const lower = description.toLowerCase();
        const matches = [];
        
        for (const pattern of this.patterns) {
            for (const keyword of pattern.keywords) {
                if (lower.includes(keyword)) {
                    matches.push(pattern.asset);
                    break;
                }
            }
        }
        
        return [...new Set(matches)]; // Remove duplicates
    }
};

// Export for use in main engine
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ASSET_LIBRARY, MOTION_PHYSICS, EASING, ASSET_MATCHER };
}
