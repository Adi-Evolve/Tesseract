/**
 * Smart Collision Detection System
 * Allows intentional collisions (physics interactions) while preventing accidental overlaps
 */

class CollisionManager {
    constructor(engine) {
        this.engine = engine;
        this.collisionPairs = new Map(); // Track intentional collision pairs
        this.spatialGrid = new Map(); // For efficient broad-phase detection
        this.gridSize = 100; // 100px grid cells
    }
    
    /**
     * Check if two objects have bounding box overlap
     */
    checkBoundingBoxCollision(obj1, obj2) {
        const bounds1 = obj1.sprite.getBounds();
        const bounds2 = obj2.sprite.getBounds();
        
        // Add small padding to account for scaling
        const padding = 5;
        
        const overlap = !(
            bounds1.right + padding < bounds2.left ||
            bounds1.left - padding > bounds2.right ||
            bounds1.bottom + padding < bounds2.top ||
            bounds1.top - padding > bounds2.bottom
        );
        
        return overlap;
    }
    
    /**
     * Calculate overlap amount (for precise separation)
     */
    getOverlapAmount(obj1, obj2) {
        const bounds1 = obj1.sprite.getBounds();
        const bounds2 = obj2.sprite.getBounds();
        
        const overlapX = Math.min(
            bounds1.right - bounds2.left,
            bounds2.right - bounds1.left
        );
        
        const overlapY = Math.min(
            bounds1.bottom - bounds2.top,
            bounds2.bottom - bounds1.top
        );
        
        return {
            x: overlapX,
            y: overlapY,
            area: overlapX * overlapY
        };
    }
    
    /**
     * Determine if collision is intentional based on animation context
     */
    isIntentionalCollision(obj1, obj2, animations) {
        const obj1Id = obj1.data.id;
        const obj2Id = obj2.data.id;
        
        // Check if objects are part of physics interactions
        for (const anim of animations) {
            // Physics-based animations usually mean intentional collision
            if (anim.type === 'physics') {
                const motion = anim.motion;
                
                // Gravity/projectile motion - object will collide with target
                if (motion === 'gravity' && anim.target === obj1Id) {
                    // Check if obj2 is the "ground" or large stationary object
                    if (this.isGroundObject(obj2) || this.isLargeStationary(obj2)) {
                        console.log(`✅ Intentional collision: ${obj1Id} falling to ${obj2Id}`);
                        return true;
                    }
                }
                
                // Orbit - object circles around center (no collision needed)
                if (motion === 'orbit' && anim.target === obj1Id) {
                    const centerX = anim.params?.centerX;
                    const centerY = anim.params?.centerY;
                    // If obj2 is at orbit center, it's intentional proximity (not collision)
                    if (Math.abs(obj2.sprite.x - centerX) < 50 && 
                        Math.abs(obj2.sprite.y - centerY) < 50) {
                        console.log(`✅ Intentional orbit: ${obj1Id} around ${obj2Id}`);
                        return true;
                    }
                }
            }
            
            // Move animations with same timing suggest choreographed interaction
            if (anim.type === 'move' && anim.target === obj1Id) {
                // Check if obj2 has move animation to same location
                const obj2Anim = animations.find(a => 
                    a.target === obj2Id && 
                    a.type === 'move' &&
                    Math.abs(a.start - anim.start) < 2 // Similar timing
                );
                
                if (obj2Anim) {
                    const dist = Math.hypot(
                        (anim.toX || obj1.data.x) - (obj2Anim.toX || obj2.data.x),
                        (anim.toY || obj1.data.y) - (obj2Anim.toY || obj2.data.y)
                    );
                    
                    if (dist < 100) {
                        console.log(`✅ Choreographed collision: ${obj1Id} meets ${obj2Id}`);
                        return true;
                    }
                }
            }
        }
        
        // Check object tags for collision hints
        if (obj1.data.collision_allowed?.includes(obj2Id) ||
            obj2.data.collision_allowed?.includes(obj1Id)) {
            console.log(`✅ Explicitly allowed collision: ${obj1Id} ↔ ${obj2Id}`);
            return true;
        }
        
        // Check if objects are part of same "group" (e.g., solar system)
        if (obj1.data.group && obj1.data.group === obj2.data.group) {
            console.log(`✅ Same group collision allowed: ${obj1Id} ↔ ${obj2Id} (${obj1.data.group})`);
            return true;
        }
        
        return false;
    }
    
    /**
     * Helper: Check if object is ground/floor
     */
    isGroundObject(obj) {
        const id = obj.data.id?.toLowerCase() || '';
        const asset = obj.data.asset?.toLowerCase() || '';
        const label = obj.data.label?.toLowerCase() || '';
        
        return (
            asset === 'ground' ||
            id.includes('ground') ||
            id.includes('floor') ||
            label.includes('ground') ||
            label.includes('floor') ||
            obj.data.y > 400 // Bottom 20% of canvas
        );
    }
    
    /**
     * Helper: Check if object is large and stationary (e.g., planet)
     */
    isLargeStationary(obj) {
        const scale = obj.data.scale || 1.0;
        const asset = obj.data.asset;
        
        // Large objects (scale > 1.5) are usually targets
        if (scale > 1.5) return true;
        
        // Planets and celestial bodies
        if (['earth', 'sun', 'moon', 'mars', 'jupiter'].includes(asset)) {
            return true;
        }
        
        return false;
    }
    
    /**
     * Resolve unintentional collisions by separating objects
     */
    resolveCollision(obj1, obj2) {
        const overlap = this.getOverlapAmount(obj1, obj2);
        
        // Determine separation direction (push apart on smaller overlap axis)
        let separateX = overlap.x < overlap.y;
        
        // Calculate separation vector
        const dx = obj2.sprite.x - obj1.sprite.x;
        const dy = obj2.sprite.y - obj1.sprite.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance === 0) {
            // Objects at exact same position - separate horizontally
            obj2.sprite.x += 100;
            obj2.originalX = obj2.sprite.x;
            console.log(`⚠️ Resolved exact overlap: moved ${obj2.data.id} right`);
            return;
        }
        
        // Normalize direction
        const normalX = dx / distance;
        const normalY = dy / distance;
        
        // Calculate minimum separation distance (sum of "radii")
        const radius1 = Math.max(
            obj1.sprite.width / 2,
            obj1.sprite.height / 2
        );
        const radius2 = Math.max(
            obj2.sprite.width / 2,
            obj2.sprite.height / 2
        );
        const minDistance = radius1 + radius2 + 20; // 20px padding
        
        // Only move obj2 (assume obj1 is placed first)
        if (distance < minDistance) {
            const separationDist = minDistance - distance;
            obj2.sprite.x += normalX * separationDist;
            obj2.sprite.y += normalY * separationDist;
            
            // Update original position (so animations start from corrected position)
            obj2.originalX = obj2.sprite.x;
            obj2.originalY = obj2.sprite.y;
            
            console.log(`✅ Separated ${obj1.data.id} and ${obj2.data.id} by ${separationDist.toFixed(0)}px`);
        }
    }
    
    /**
     * Build spatial grid for efficient broad-phase collision detection
     */
    buildSpatialGrid(objects) {
        this.spatialGrid.clear();
        
        objects.forEach((obj, id) => {
            const cellX = Math.floor(obj.sprite.x / this.gridSize);
            const cellY = Math.floor(obj.sprite.y / this.gridSize);
            const key = `${cellX},${cellY}`;
            
            if (!this.spatialGrid.has(key)) {
                this.spatialGrid.set(key, []);
            }
            this.spatialGrid.get(key).push({ id, obj });
        });
    }
    
    /**
     * Get nearby objects (only check objects in same or adjacent cells)
     */
    getNearbyObjects(obj, objects) {
        const cellX = Math.floor(obj.sprite.x / this.gridSize);
        const cellY = Math.floor(obj.sprite.y / this.gridSize);
        const nearby = [];
        
        // Check 9 cells (3x3 grid centered on object)
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                const key = `${cellX + dx},${cellY + dy}`;
                const cellObjects = this.spatialGrid.get(key) || [];
                nearby.push(...cellObjects);
            }
        }
        
        return nearby;
    }
    
    /**
     * Main collision detection & resolution function
     */
    detectAndResolve(objects, animations) {
        console.log('🔍 Starting collision detection...');
        
        // Build spatial grid for O(n) instead of O(n²) complexity
        this.buildSpatialGrid(objects);
        
        const objectsArray = Array.from(objects.values());
        let collisionsResolved = 0;
        let intentionalCollisions = 0;
        
        // Check each object against nearby objects
        for (let i = 0; i < objectsArray.length; i++) {
            const obj1 = objectsArray[i];
            const nearby = this.getNearbyObjects(obj1, objects);
            
            for (const { id: id2, obj: obj2 } of nearby) {
                // Skip self-comparison
                if (obj1.data.id === obj2.data.id) continue;
                
                // Skip if already checked (avoid duplicate checks)
                const pairKey = [obj1.data.id, obj2.data.id].sort().join('-');
                if (this.collisionPairs.has(pairKey)) continue;
                this.collisionPairs.set(pairKey, true);
                
                // Check for collision
                if (this.checkBoundingBoxCollision(obj1, obj2)) {
                    // Determine if intentional
                    if (this.isIntentionalCollision(obj1, obj2, animations)) {
                        intentionalCollisions++;
                        // Don't separate - this collision is part of the story
                    } else {
                        // Unintentional overlap - separate them
                        this.resolveCollision(obj1, obj2);
                        collisionsResolved++;
                    }
                }
            }
        }
        
        console.log(`✅ Collision detection complete:`);
        console.log(`   - ${intentionalCollisions} intentional collisions allowed`);
        console.log(`   - ${collisionsResolved} overlaps resolved`);
        
        // Clear pair cache for next frame
        this.collisionPairs.clear();
    }
}

// Export for use in main engine
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CollisionManager };
}
