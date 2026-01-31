# ENHANCED PROMPT: Teaching-Quality Educational Animations

## The Problem with Current Animations

❌ **What's Wrong:**
- Single example (1 ball falling = boring)
- No labels explaining what's happening
- No visual storytelling
- Too simple (just objects moving)
- Not informative (no teaching progression)

✅ **What We Need:**
- Multiple examples showing different scenarios
- Rich labels and annotations
- Progressive teaching like a teacher explaining
- 30+ seconds with proper sequencing
- Every 3-5 seconds something new happens
- Visual narrative that tells a story

---

## THE COMPLETE TEACHING-FOCUSED PROMPT

Copy this entire prompt and use with ChatGPT/Claude/Gemini:

```
Create a TEACHING-QUALITY educational animation for: [TOPIC]

You are creating an animation that teaches like an expert teacher explaining to students. Think of this as a 30-40 second educational movie that progressively reveals the concept through multiple examples and clear visual explanations.

═══════════════════════════════════════════════════════════════
CRITICAL TEACHING REQUIREMENTS
═══════════════════════════════════════════════════════════════

1. MULTIPLE EXAMPLES (Not Single Simulation!)
   - Show 2-3 DIFFERENT scenarios demonstrating the same concept
   - Example for Gravity: Ball drop → Pendulum swing → Projectile arc
   - Example for Newton's 2nd Law: Light mass (fast) → Heavy mass (slow) → Comparison
   - Each example should last 8-12 seconds, then transition to next

2. RICH LABELING & ANNOTATIONS
   - Label ALL key concepts as text objects
   - Show formulas appearing at key moments
   - Add arrows pointing to important elements
   - Display values/measurements during demonstration
   - Example: Not just "Force" arrow, but "Force: 10N" with arrow

3. PROGRESSIVE STORYTELLING (Like Teacher Explaining)
   Stage 1 (0-5s): "Here's what we're looking at" - Introduce objects
   Stage 2 (5-10s): "Notice this..." - Highlight key element
   Stage 3 (10-20s): "Let's see what happens..." - First example
   Stage 4 (20-30s): "Now compare with..." - Second example
   Stage 5 (30-40s): "Therefore..." - Show conclusion/formula

4. VISUAL NARRATIVE ELEMENTS
   - Use glow/highlight to draw attention
   - Fade in labels explaining each step
   - Show cause-effect relationships
   - Comparison side-by-side when needed
   - Visual "reveals" of formulas/concepts

5. PACING RULES
   - Total duration: 30-40 seconds (NOT 15-20)
   - No static frame > 5 seconds (always something moving/appearing)
   - Smooth transitions between examples
   - Build complexity progressively

═══════════════════════════════════════════════════════════════
CANVAS & COORDINATE RULES (UNCHANGED)
═══════════════════════════════════════════════════════════════

Canvas: 800×400 pixels, Origin: top-left (0,0), Center: (400,200)
Safe zone: x:50-750, y:50-350
NEVER use y:0, y:400, x:0, x:800 (edges)
NEVER use y>400 or x>800 (out of bounds)

═══════════════════════════════════════════════════════════════
EXAMPLE: Newton's Second Law (F=ma) - TEACHING VERSION
═══════════════════════════════════════════════════════════════

{
  "analysis": {
    "title": "Newton's Second Law - Force and Acceleration",
    "category": "physics",
    "description": "Demonstrates how force produces acceleration, and how mass affects the acceleration for the same force.",
    "formula": "F = ma",
    "duration": 38
  },
  "objects": [
    // Stage 1: Introduction (0-5s)
    {"id":"title","type":"text","x":400,"y":80,"text":"Newton's 2nd Law: F = ma","fontSize":24,"fill":"#1e40af","opacity":0},
    
    // Stage 2: Light mass scenario (5-15s)
    {"id":"light_mass","type":"rect","x":150,"y":200,"width":60,"height":40,"fill":"#60a5fa","stroke":"#1e40af","strokeWidth":2,"label":"1kg","opacity":0},
    {"id":"force1","type":"arrow","x":100,"y":180,"points":[0,0,60,0],"stroke":"#ef4444","strokeWidth":4,"opacity":0},
    {"id":"force1_label","type":"text","x":130,"y":160,"text":"Force: 10N","fontSize":14,"fill":"#ef4444","opacity":0},
    {"id":"accel1_label","type":"text","x":150,"y":260,"text":"Acceleration: 10 m/s²","fontSize":14,"fill":"#22c55e","opacity":0},
    
    // Stage 3: Heavy mass scenario (15-25s)
    {"id":"heavy_mass","type":"rect","x":150,"y":200,"width":80,"height":60,"fill":"#1e40af","stroke":"#1e3a8a","strokeWidth":3,"label":"5kg","opacity":0},
    {"id":"force2","type":"arrow","x":100,"y":180,"points":[0,0,60,0],"stroke":"#ef4444","strokeWidth":4,"opacity":0},
    {"id":"force2_label","type":"text","x":130,"y":160,"text":"Force: 10N (same)","fontSize":14,"fill":"#ef4444","opacity":0},
    {"id":"accel2_label","type":"text","x":150,"y":290,"text":"Acceleration: 2 m/s²","fontSize":14,"fill":"#f59e0b","opacity":0},
    
    // Stage 4: Comparison (25-35s)
    {"id":"comparison_box","type":"rect","x":400,"y":200,"width":350,"height":150,"fill":"#f3f4f6","stroke":"#6b7280","strokeWidth":2,"opacity":0},
    {"id":"comp_title","type":"text","x":400,"y":140,"text":"Key Insight","fontSize":20,"fill":"#1e40af","opacity":0},
    {"id":"comp_text1","type":"text","x":400,"y":180,"text":"Same Force + Less Mass = More Acceleration","fontSize":14,"fill":"#22c55e","opacity":0},
    {"id":"comp_text2","type":"text","x":400,"y":210,"text":"Same Force + More Mass = Less Acceleration","fontSize":14,"fill":"#f59e0b","opacity":0},
    
    // Stage 5: Formula reveal (35-38s)
    {"id":"formula_box","type":"rect","x":400,"y":280,"width":200,"height":60,"fill":"#1e40af","stroke":"#1e3a8a","strokeWidth":3,"opacity":0},
    {"id":"formula","type":"text","x":400,"y":280,"text":"F = m × a","fontSize":28,"fill":"#ffffff","opacity":0}
  ],
  "animations": [
    // Stage 1: Title introduction (0-5s)
    {"target":"title","type":"fade_in","start":0,"duration":2,"easing":"ease_in_out"},
    {"target":"title","type":"glow","start":1,"duration":2,"intensity":0.3},
    
    // Stage 2: Light mass demonstration (5-15s)
    {"target":"light_mass","type":"fade_in","start":5,"duration":1.5,"easing":"ease_in_out"},
    {"target":"force1","type":"fade_in","start":6,"duration":1,"easing":"ease_in_out"},
    {"target":"force1_label","type":"fade_in","start":6.5,"duration":1,"easing":"ease_in_out"},
    {"target":"light_mass","type":"move","start":8,"duration":4,"toX":600,"toY":200,"easing":"ease_in_out","description":"Fast acceleration"},
    {"target":"force1","type":"move","start":8,"duration":4,"toX":550,"toY":180,"easing":"ease_in_out"},
    {"target":"force1_label","type":"move","start":8,"duration":4,"toX":580,"toY":160,"easing":"ease_in_out"},
    {"target":"accel1_label","type":"fade_in","start":9,"duration":1,"easing":"ease_in_out"},
    {"target":"accel1_label","type":"move","start":9,"duration":3,"toX":600,"toY":260,"easing":"ease_in_out"},
    {"target":"light_mass","type":"glow","start":11,"duration":2,"intensity":0.4,"description":"Highlight speed"},
    
    // Transition: Fade out light mass (13-15s)
    {"target":"light_mass","type":"fade_out","start":13,"duration":1.5},
    {"target":"force1","type":"fade_out","start":13,"duration":1.5},
    {"target":"force1_label","type":"fade_out","start":13,"duration":1.5},
    {"target":"accel1_label","type":"fade_out","start":13,"duration":1.5},
    
    // Stage 3: Heavy mass demonstration (15-25s)
    {"target":"heavy_mass","type":"fade_in","start":15,"duration":1.5,"easing":"ease_in_out"},
    {"target":"force2","type":"fade_in","start":16,"duration":1,"easing":"ease_in_out"},
    {"target":"force2_label","type":"fade_in","start":16.5,"duration":1,"easing":"ease_in_out"},
    {"target":"heavy_mass","type":"move","start":18,"duration":5,"toX":400,"toY":200,"easing":"ease_in_out","description":"Slow acceleration"},
    {"target":"force2","type":"move","start":18,"duration":5,"toX":350,"toY":180,"easing":"ease_in_out"},
    {"target":"force2_label","type":"move","start":18,"duration":5,"toX":380,"toY":160,"easing":"ease_in_out"},
    {"target":"accel2_label","type":"fade_in","start":19,"duration":1,"easing":"ease_in_out"},
    {"target":"accel2_label","type":"move","start":19,"duration":4,"toX":400,"toY":290,"easing":"ease_in_out"},
    {"target":"heavy_mass","type":"glow","start":22,"duration":2,"intensity":0.4,"description":"Highlight slower speed"},
    
    // Stage 4: Comparison reveal (25-35s)
    {"target":"comparison_box","type":"fade_in","start":25,"duration":1.5,"easing":"ease_in_out"},
    {"target":"comp_title","type":"fade_in","start":26,"duration":1,"easing":"ease_in_out"},
    {"target":"comp_text1","type":"fade_in","start":27,"duration":1.5,"easing":"ease_in_out"},
    {"target":"comp_text1","type":"glow","start":28,"duration":1.5,"intensity":0.3},
    {"target":"comp_text2","type":"fade_in","start":29,"duration":1.5,"easing":"ease_in_out"},
    {"target":"comp_text2","type":"glow","start":30,"duration":1.5,"intensity":0.3},
    
    // Stage 5: Formula reveal (35-38s)
    {"target":"formula_box","type":"fade_in","start":35,"duration":1,"easing":"ease_in_out"},
    {"target":"formula","type":"fade_in","start":35.5,"duration":1.5,"easing":"ease_in_out"},
    {"target":"formula_box","type":"scale","start":35,"duration":2,"toScale":1.15,"easing":"ease_in_out"},
    {"target":"formula","type":"glow","start":36,"duration":2,"intensity":0.5}
  ],
  "stages": [
    {"title":"Introduction","start":0,"end":5,"description":"Present the law"},
    {"title":"Light Mass Example","start":5,"end":15,"description":"Force on 1kg mass produces high acceleration"},
    {"title":"Heavy Mass Example","start":15,"end":25,"description":"Same force on 5kg mass produces low acceleration"},
    {"title":"Comparison","start":25,"end":35,"description":"Compare the two scenarios side-by-side"},
    {"title":"Conclusion","start":35,"end":38,"description":"Formula F=ma revealed"}
  ],
  "narration": "Newton's Second Law states that force equals mass times acceleration. Let's see this in action. First, we apply a 10N force to a light 1kg mass. Notice how it accelerates quickly at 10 m/s². Now watch what happens when we apply the same 10N force to a heavier 5kg mass. It accelerates much slower, only 2 m/s². This demonstrates a key insight: the same force produces more acceleration on lighter objects and less acceleration on heavier objects. This relationship is captured perfectly in the formula F = ma, where acceleration is directly proportional to force and inversely proportional to mass."
}

═══════════════════════════════════════════════════════════════
EXAMPLE: Gravity - TEACHING VERSION (Multiple Scenarios)
═══════════════════════════════════════════════════════════════

{
  "analysis": {
    "title": "Gravity - Universal Force of Attraction",
    "category": "physics",
    "description": "Demonstrates gravity through three distinct scenarios: free fall, pendulum motion, and projectile motion.",
    "formula": "F = G(m₁m₂)/r²",
    "duration": 40
  },
  "objects": [
    // Stage 1: Title & Earth (0-5s)
    {"id":"title","type":"text","x":400,"y":70,"text":"Gravity: Earth's Pull","fontSize":22,"fill":"#1e40af","opacity":0},
    {"id":"earth","type":"circle","x":400,"y":350,"radius":40,"fill":"#3b82f6","stroke":"#1e40af","strokeWidth":3,"label":"Earth","opacity":0},
    {"id":"gravity_arrow","type":"arrow","x":400,"y":250,"points":[0,0,0,50],"stroke":"#ef4444","strokeWidth":3,"opacity":0},
    {"id":"gravity_label","type":"text","x":450,"y":275,"text":"Gravity: 9.8 m/s²","fontSize":14,"fill":"#ef4444","opacity":0},
    
    // Scenario 1: Free Fall (5-15s)
    {"id":"ball1","type":"circle","x":300,"y":100,"radius":15,"fill":"#facc15","stroke":"#ca8a04","strokeWidth":2,"label":"Ball","opacity":0},
    {"id":"scenario1_label","type":"text","x":300,"y":70,"text":"Scenario 1: Free Fall","fontSize":16,"fill":"#1e40af","opacity":0},
    {"id":"height_label","type":"text","x":250,"y":180,"text":"Height: 50m","fontSize":12,"fill":"#6b7280","opacity":0},
    {"id":"velocity_label","type":"text","x":300,"y":220,"text":"v = 0","fontSize":14,"fill":"#22c55e","opacity":0},
    
    // Scenario 2: Pendulum (15-27s)
    {"id":"pivot","type":"circle","x":500,"y":100,"radius":5,"fill":"#374151","stroke":"#1f2937","strokeWidth":2,"opacity":0},
    {"id":"string","type":"line","x":500,"y":100,"points":[0,0,0,100],"stroke":"#6b7280","strokeWidth":2,"opacity":0},
    {"id":"ball2","type":"circle","x":500,"y":200,"radius":15,"fill":"#f97316","stroke":"#c2410c","strokeWidth":2,"label":"Pendulum","opacity":0},
    {"id":"scenario2_label","type":"text","x":500,"y":70,"text":"Scenario 2: Pendulum","fontSize":16,"fill":"#1e40af","opacity":0},
    {"id":"pendulum_arc","type":"arc","x":500,"y":100,"radius":100,"startAngle":0,"endAngle":180,"stroke":"#d1d5db","strokeWidth":1,"opacity":0},
    
    // Scenario 3: Projectile (27-40s)
    {"id":"cannon","type":"rect","x":150,"y":300,"width":50,"height":30,"fill":"#475569","stroke":"#1e293b","strokeWidth":2,"opacity":0},
    {"id":"ball3","type":"circle","x":200,"y":290,"radius":12,"fill":"#10b981","stroke":"#059669","strokeWidth":2,"label":"Projectile","opacity":0},
    {"id":"scenario3_label","type":"text","x":400,"y":70,"text":"Scenario 3: Projectile Motion","fontSize":16,"fill":"#1e40af","opacity":0},
    {"id":"trajectory","type":"line","x":200,"y":290,"points":[0,0,300,-80,400,0],"stroke":"#d1d5db","strokeWidth":2,"opacity":0,"dashed":true},
    {"id":"horizontal_label","type":"text","x":350,"y":320,"text":"Horizontal: constant","fontSize":12,"fill":"#3b82f6","opacity":0},
    {"id":"vertical_label","type":"text","x":350,"y":340,"text":"Vertical: accelerates down","fontSize":12,"fill":"#ef4444","opacity":0}
  ],
  "animations": [
    // Stage 1: Introduction (0-5s)
    {"target":"title","type":"fade_in","start":0,"duration":2},
    {"target":"earth","type":"fade_in","start":1,"duration":2},
    {"target":"gravity_arrow","type":"fade_in","start":2,"duration":1.5},
    {"target":"gravity_label","type":"fade_in","start":2.5,"duration":1.5},
    
    // Scenario 1: Free Fall (5-15s)
    {"target":"scenario1_label","type":"fade_in","start":5,"duration":1.5},
    {"target":"ball1","type":"fade_in","start":6,"duration":1},
    {"target":"height_label","type":"fade_in","start":6.5,"duration":1},
    {"target":"velocity_label","type":"fade_in","start":7,"duration":1},
    // Ball falls with increasing velocity
    {"target":"ball1","type":"physics","start":8,"duration":5,"velocityX":0,"velocityY":0,"gravity":40},
    {"target":"velocity_label","type":"move","start":8,"duration":5,"toX":300,"toY":280},
    {"target":"ball1","type":"glow","start":12,"duration":2,"intensity":0.4},
    // Fade out scenario 1
    {"target":"scenario1_label","type":"fade_out","start":13.5,"duration":1.5},
    {"target":"ball1","type":"fade_out","start":13.5,"duration":1.5},
    {"target":"height_label","type":"fade_out","start":13.5,"duration":1.5},
    {"target":"velocity_label","type":"fade_out","start":13.5,"duration":1.5},
    
    // Scenario 2: Pendulum (15-27s)
    {"target":"scenario2_label","type":"fade_in","start":15,"duration":1.5},
    {"target":"pendulum_arc","type":"fade_in","start":16,"duration":1},
    {"target":"pivot","type":"fade_in","start":16.5,"duration":1},
    {"target":"string","type":"fade_in","start":16.5,"duration":1},
    {"target":"ball2","type":"fade_in","start":17,"duration":1},
    // Pendulum swings back and forth
    {"target":"ball2","type":"move","start":18,"duration":2,"toX":550,"toY":250,"easing":"ease_in_out"},
    {"target":"string","type":"rotate","start":18,"duration":2,"toRotation":45,"easing":"ease_in_out"},
    {"target":"ball2","type":"move","start":20,"duration":3,"toX":450,"toY":250,"easing":"ease_in_out"},
    {"target":"string","type":"rotate","start":20,"duration":3,"toRotation":-45,"easing":"ease_in_out"},
    {"target":"ball2","type":"move","start":23,"duration":2,"toX":500,"toY":200,"easing":"ease_in_out"},
    {"target":"string","type":"rotate","start":23,"duration":2,"toRotation":0,"easing":"ease_in_out"},
    {"target":"ball2","type":"glow","start":24,"duration":2,"intensity":0.4},
    // Fade out scenario 2
    {"target":"scenario2_label","type":"fade_out","start":25.5,"duration":1.5},
    {"target":"pendulum_arc","type":"fade_out","start":25.5,"duration":1.5},
    {"target":"pivot","type":"fade_out","start":25.5,"duration":1.5},
    {"target":"string","type":"fade_out","start":25.5,"duration":1.5},
    {"target":"ball2","type":"fade_out","start":25.5,"duration":1.5},
    
    // Scenario 3: Projectile (27-40s)
    {"target":"scenario3_label","type":"fade_in","start":27,"duration":1.5},
    {"target":"trajectory","type":"fade_in","start":28,"duration":1},
    {"target":"cannon","type":"fade_in","start":28.5,"duration":1},
    {"target":"ball3","type":"fade_in","start":29,"duration":1},
    {"target":"horizontal_label","type":"fade_in","start":29.5,"duration":1},
    {"target":"vertical_label","type":"fade_in","start":30,"duration":1},
    // Projectile motion - parabolic arc
    {"target":"ball3","type":"physics","start":31,"duration":6,"velocityX":120,"velocityY":-100,"gravity":35},
    {"target":"ball3","type":"glow","start":35,"duration":3,"intensity":0.4}
  ],
  "stages": [
    {"title":"Introduction","start":0,"end":5,"description":"Gravity explained"},
    {"title":"Free Fall","start":5,"end":15,"description":"Object drops straight down"},
    {"title":"Pendulum","start":15,"end":27,"description":"Gravity creates oscillation"},
    {"title":"Projectile","start":27,"end":40,"description":"Parabolic motion under gravity"}
  ],
  "narration": "Gravity is the force that attracts all objects with mass toward each other. On Earth, gravity pulls everything downward at 9.8 m/s². Let's see gravity in action through three different scenarios. First, free fall: when we drop a ball from 50 meters, gravity accelerates it downward, increasing its velocity until it hits the ground. Second, a pendulum: gravity pulls the bob back to equilibrium, creating a repeating back-and-forth motion. Third, projectile motion: when we launch an object at an angle, gravity acts only on the vertical component, creating a beautiful parabolic arc while the horizontal velocity remains constant. All three scenarios demonstrate the same universal force: gravity."
}

═══════════════════════════════════════════════════════════════
YOUR TASK
═══════════════════════════════════════════════════════════════

Now create a teaching-quality animation for: [TOPIC]

Follow the template above with:
✓ Multiple scenarios (2-3 different examples)
✓ Rich labels and annotations
✓ Progressive stages (0-5s intro, then examples, then conclusion)
✓ 30-40 second duration
✓ Something new every 3-5 seconds
✓ Smooth transitions between scenarios
✓ Detailed narration connecting all parts

Make it educational, informative, and visually engaging like a documentary!
```

---

## How to Use This Prompt

1. **Copy the entire prompt above** (from "Create a TEACHING-QUALITY..." to end)
2. **Replace `[TOPIC]`** with your specific topic
3. **Paste into ChatGPT 4 or Claude 3.5 Sonnet**
4. **Validate output**: `python validate_animation.py output.json`
5. **Accept only if score is 7+/10** and has multiple scenarios

---

## Key Differences from Old Prompt

| Old Prompt | New Teaching Prompt |
|------------|---------------------|
| Single example | 2-3 scenarios |
| 15-20 seconds | 30-40 seconds |
| Basic labels | Rich annotations + values |
| Simple motion | Progressive storytelling |
| 2-3 objects | 10-15 objects with labels |
| Linear sequence | Multi-stage reveal |
| Shows action | Explains WHY action happens |

---

## Validation Checklist

Before accepting an animation, verify:

- [ ] Has 2-3 distinct scenarios/examples
- [ ] Each scenario has labels explaining what's happening
- [ ] Duration is 30-40 seconds
- [ ] No static period > 5 seconds
- [ ] Shows comparisons or progressive reveal
- [ ] Has conclusion/formula reveal at end
- [ ] Narration ties everything together
- [ ] Validation score is 7+/10

---

## Expected Quality Improvement

With this prompt, you should get:
- **Conceptual depth**: 8/10 (vs current 4/10)
- **Educational value**: 9/10 (vs current 5/10)
- **Visual complexity**: 15+ objects (vs current 2-3)
- **Teaching clarity**: Like watching a Khan Academy video

This will make your dataset truly valuable for training AI to create educational content!
