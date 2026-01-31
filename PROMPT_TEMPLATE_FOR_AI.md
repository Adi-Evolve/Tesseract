# AI Prompt for Generating High-Quality Educational Animations

## How to Use This Prompt

1. **Copy the template below** (starting from "Create an educational...")
2. **Replace `[TOPIC]`** with your specific topic (e.g., "Newton's Second Law", "DNA Transcription", "Quadratic Formula")
3. **Paste into ChatGPT, Claude, or Gemini**
4. **Review the output** using `validate_animation.py`
5. **Only accept animations scoring 7+/10**

---

## The Prompt Template

```
Create an educational animation visualization for: [TOPIC]

CRITICAL REQUIREMENTS:

Canvas Specifications:
- Canvas size: 800×400 pixels
- Origin: top-left corner at (0, 0)
- Center point: (400, 200)
- Safe zone: Keep ALL objects between x:50-750, y:50-350

Coordinate Rules (MUST FOLLOW):
- Center objects at (400, 200) by default
- NEVER use y:0, y:400, x:0, or x:800 - these are EDGE positions
- NEVER use y>400 or x>800 - these are OUT OF BOUNDS
- For multiple objects, space them horizontally (e.g., 200, 400, 600)
- Example positions:
  - Top area: y:80-150
  - Middle area: y:180-220
  - Bottom area: y:250-320

Animation Timing (MUST FOLLOW):
- Total duration: 15-25 seconds (NOT 60-120 seconds)
- Stage 1 (0-3s): Fade in objects
- Stage 2 (3-10s): Main demonstration
- Stage 3 (10-15s): Conclusion/effects
- ALWAYS start with fade_in animations (1-2s duration)
- Overlap animations - start new ones before previous finish
- NO gaps > 2 seconds between animations

Animation Quality Standards:
✓ Every object MUST have fade_in animation at start
✓ Use move animations to show motion/relationships
✓ Use glow to highlight important moments
✓ Use scale to show growth/emphasis
✓ Objects must INTERACT - cause and effect
✓ Smooth transitions with "ease_in_out" easing

JSON Structure Required:
{
  "analysis": {
    "title": "Clear concept name",
    "category": "physics/chemistry/biology/mathematics",
    "description": "One sentence explanation",
    "formula": "Relevant equation (if applicable)",
    "duration": 20  // MUST be 15-25 seconds
  },
  "objects": [
    {
      "id": "unique_id",
      "type": "circle/rect/arrow/complex_shape",
      "x": 400,  // Center by default
      "y": 200,
      "width": 60,  // For rect
      "height": 40,
      "radius": 30,  // For circle
      "fill": "#3b82f6",  // Use vibrant colors
      "stroke": "#1e40af",
      "strokeWidth": 2,
      "label": "Name"
    }
  ],
  "animations": [
    {
      "target": "object_id",
      "type": "fade_in",  // START WITH THESE
      "start": 0,
      "duration": 1.5,
      "easing": "ease_in_out"
    },
    {
      "target": "object_id",
      "type": "move",
      "start": 2,  // OVERLAP WITH PREVIOUS
      "duration": 3,
      "toX": 500,
      "toY": 250,
      "easing": "ease_in_out"
    }
  ],
  "stages": [
    {
      "title": "Introduction",
      "start": 0,
      "end": 3,
      "description": "Setup"
    },
    {
      "title": "Demonstration",
      "start": 3,
      "end": 12,
      "description": "Main concept"
    },
    {
      "title": "Conclusion",
      "start": 12,
      "end": 20,
      "description": "Key takeaway"
    }
  ],
  "narration": "Clear educational explanation connecting visual to concept."
}

EXAMPLE - Perfect Coordinate Usage:
For "Newton's First Law":
- Ball at center: (400, 200)
- Force arrow: (400, 120) [above ball]
- Ground line: y=320 [bottom but not edge]
- Labels: (100, 80) [top-left area], (650, 80) [top-right area]

Available Animation Types:
- fade_in: Gradually appear (USE AT START)
- fade_out: Gradually disappear
- move: Change position (toX, toY)
- rotate: Spin (toRotation in degrees)
- scale: Grow/shrink (toScale: 0.5 to 2.0)
- glow: Highlight effect (intensity: 0.2-0.5)
- follow: Track another object (followTarget: "object_id")
- physics: Projectile motion (velocityX, velocityY, gravity)

Available Object Types:
- circle: Simple shapes
- rect: Boxes, bars, platforms
- ellipse: Ovals
- arrow: Directional indicators
- line: Connections
- text: Labels, formulas
- particle: Small glowing dots
- spring: Coiled springs
- wave: Sine waves
- complex_shape with shape property:
  - "atom": Atomic structure
  - "dna": DNA helix
  - "cell": Biological cell
  - "heart": Heart icon
  - "molecule": Chemical structure

OUTPUT FORMAT:
Provide ONLY the valid JSON object. No markdown formatting, no explanations before/after.
Start with { and end with }
```

---

## Example Good Prompts

### Physics Example
```
Create an educational animation visualization for: Newton's Second Law (F=ma)

[paste full template above, replacing [TOPIC] with "Newton's Second Law (F=ma)"]
```

### Chemistry Example
```
Create an educational animation visualization for: Ionic Bond Formation between Sodium and Chlorine

[paste full template above]
```

### Mathematics Example
```
Create an educational animation visualization for: Pythagorean Theorem Proof

[paste full template above]
```

### Biology Example
```
Create an educational animation visualization for: Osmosis through Semi-Permeable Membrane

[paste full template above]
```

---

## Validation Workflow

After getting AI output:

1. **Save to file**: Save the JSON as `new_animation.json`

2. **Validate quality**:
   ```bash
   python validate_animation.py new_animation.json
   ```

3. **Check score**:
   - **8-10**: ✅ Excellent - Add to dataset immediately
   - **6-7**: ⚠️ Good - Minor fixes needed
   - **4-5**: 🔧 Fair - Significant rework required
   - **0-3**: ❌ Poor - Regenerate with stricter prompt

4. **Common fixes if score < 8**:
   - **Out of bounds**: Move objects to x:100-700, y:80-320
   - **No fade_in**: Add fade_in animations at start (0-2s)
   - **Too long**: Reduce duration to 15-25s
   - **Timing gaps**: Overlap animations more
   - **Static objects**: Add move/rotate/scale animations

5. **Test in gallery**:
   ```bash
   python -m http.server 8080
   # Open: http://localhost:8080/gallery.html
   ```

---

## Quality Checklist Before Accepting

Before adding animation to TRAINING_DATASET.json:

- [ ] Score is 8+/10 from validator
- [ ] All objects are within x:50-750, y:50-350
- [ ] Duration is 15-25 seconds (not 60+)
- [ ] Starts with fade_in animations
- [ ] Animations overlap smoothly (no 5+ second gaps)
- [ ] Objects demonstrate the concept (not just static display)
- [ ] Uses at least 3 different animation types
- [ ] Educational narration connects visual to concept
- [ ] Tested in gallery.html - looks good visually

---

## Alternative: Use Claude 3.5 Sonnet API

If ChatGPT/Gemini produce poor results, use Claude API:

```python
import anthropic

client = anthropic.Anthropic(api_key="your-api-key")

prompt = """
Create an educational animation visualization for: [YOUR TOPIC]

[paste full template from above]
"""

message = client.messages.create(
    model="claude-3-5-sonnet-20241022",
    max_tokens=4000,
    messages=[{"role": "user", "content": prompt}]
)

print(message.content[0].text)
```

Claude 3.5 Sonnet has better spatial reasoning and follows coordinate constraints more accurately than GPT-4.

---

## Next Steps

1. **Test the prompt**: Try generating 3 animations with different AI models
2. **Compare quality**: Run validator on each output
3. **Pick best AI**: Use whichever consistently scores 7+/10
4. **Batch generate**: Create 20-30 animations
5. **Quality filter**: Only keep animations scoring 8+/10
6. **Build dataset**: Aim for 50+ high-quality examples

---

## Cost Estimates

- **ChatGPT-4**: ~$0.01 per animation ($0.50 for 50 animations)
- **Claude 3.5 Sonnet API**: ~$0.02 per animation ($1 for 50 animations)
- **Gemini Pro**: Free tier (60 requests/min)

**Recommended**: Start with Gemini (free), validate outputs, then switch to Claude API if quality is poor.
