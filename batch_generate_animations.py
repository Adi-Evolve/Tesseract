"""
Batch Animation Generator using Claude API
Generates high-quality educational animations automatically
"""

import json
import anthropic
import time
from pathlib import Path

# Paste your Anthropic API key here (get from: https://console.anthropic.com/)
# Cost: ~$0.02 per animation, ~$1 for 50 animations
API_KEY = "your-api-key-here"  # REPLACE WITH YOUR KEY

# Topics to generate (customize this list)
TOPICS = [
    # Physics
    "Newton's Third Law - Action and Reaction",
    "Conservation of Momentum in Collisions",
    "Doppler Effect with Sound Waves",
    "Electromagnetic Induction",
    "Simple Pendulum Motion",
    
    # Chemistry
    "Ionic Bond Formation - NaCl",
    "Covalent Bonding in Water (H2O)",
    "Acid-Base Neutralization Reaction",
    "Exothermic vs Endothermic Reactions",
    "Electrochemical Cell (Battery)",
    
    # Biology
    "Cellular Respiration in Mitochondria",
    "Osmosis through Cell Membrane",
    "DNA Transcription Process",
    "Enzyme-Substrate Interaction",
    "Nerve Impulse Transmission",
    
    # Mathematics
    "Pythagorean Theorem Geometric Proof",
    "Sine and Cosine on Unit Circle",
    "Derivative as Rate of Change",
    "Integration as Area Under Curve",
    "Completing the Square",
]

PROMPT_TEMPLATE = """Create an educational animation visualization for: {topic}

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
- Stage 2 (3-15s): Main demonstration
- Stage 3 (15-20s): Conclusion/effects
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
{{
  "analysis": {{
    "title": "Clear concept name",
    "category": "physics/chemistry/biology/mathematics",
    "description": "One sentence explanation",
    "formula": "Relevant equation (if applicable)",
    "duration": 20
  }},
  "objects": [
    {{
      "id": "unique_id",
      "type": "circle/rect/arrow/complex_shape",
      "x": 400,
      "y": 200,
      "width": 60,
      "height": 40,
      "radius": 30,
      "fill": "#3b82f6",
      "stroke": "#1e40af",
      "strokeWidth": 2,
      "label": "Name"
    }}
  ],
  "animations": [
    {{
      "target": "object_id",
      "type": "fade_in",
      "start": 0,
      "duration": 1.5,
      "easing": "ease_in_out"
    }},
    {{
      "target": "object_id",
      "type": "move",
      "start": 2,
      "duration": 3,
      "toX": 500,
      "toY": 250,
      "easing": "ease_in_out"
    }}
  ],
  "stages": [
    {{
      "title": "Introduction",
      "start": 0,
      "end": 3,
      "description": "Setup"
    }},
    {{
      "title": "Demonstration",
      "start": 3,
      "end": 15,
      "description": "Main concept"
    }},
    {{
      "title": "Conclusion",
      "start": 15,
      "end": 20,
      "description": "Key takeaway"
    }}
  ],
  "narration": "Clear educational explanation connecting visual to concept."
}}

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
- circle, rect, ellipse, arrow, line, text, particle, spring, wave
- complex_shape with shape property: "atom", "dna", "cell", "heart", "molecule"

OUTPUT FORMAT:
Provide ONLY the valid JSON object. No markdown formatting, no explanations.
Start with {{ and end with }}
"""

def generate_animation(topic: str, client: anthropic.Anthropic) -> dict:
    """Generate a single animation using Claude API"""
    
    prompt = PROMPT_TEMPLATE.format(topic=topic)
    
    print(f"\n{'='*80}")
    print(f"Generating: {topic}")
    print(f"{'='*80}")
    
    try:
        message = client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=4000,
            messages=[{
                "role": "user",
                "content": prompt
            }]
        )
        
        response_text = message.content[0].text
        
        # Extract JSON if wrapped in markdown
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0].strip()
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0].strip()
        
        # Parse JSON
        animation = json.loads(response_text)
        
        print("✅ Generated successfully")
        return animation
        
    except json.JSONDecodeError as e:
        print(f"❌ JSON parsing error: {e}")
        print(f"Response: {response_text[:200]}...")
        return None
    except Exception as e:
        print(f"❌ API error: {e}")
        return None

def validate_animation_score(animation: dict) -> tuple[float, list]:
    """Quick validation check (simplified version)"""
    issues = []
    score = 10.0
    
    # Check objects exist
    objects = animation.get('objects', [])
    if not objects:
        return 0, ["No objects defined"]
    
    # Check coordinates
    for obj in objects:
        x, y = obj.get('x', 0), obj.get('y', 0)
        if x < 50 or x > 750:
            score -= 0.5
            issues.append(f"Object {obj.get('id')} has bad x: {x}")
        if y < 50 or y > 350:
            score -= 0.5
            issues.append(f"Object {obj.get('id')} has bad y: {y}")
    
    # Check animations exist
    animations = animation.get('animations', [])
    if not animations:
        score -= 3
        issues.append("No animations defined")
    
    # Check for fade_in
    if not any(a.get('type') == 'fade_in' for a in animations):
        score -= 1
        issues.append("No fade_in animations")
    
    # Check duration
    duration = animation.get('analysis', {}).get('duration', 0)
    if duration < 10 or duration > 60:
        score -= 1
        issues.append(f"Duration {duration}s outside 10-60s range")
    
    return max(0, score), issues

def main():
    if API_KEY == "your-api-key-here":
        print("❌ ERROR: Please set your Anthropic API key in the script")
        print("\nGet your API key from: https://console.anthropic.com/")
        print("Then edit line 13 of this file and paste your key")
        return
    
    # Initialize Claude client
    client = anthropic.Anthropic(api_key=API_KEY)
    
    # Create output directory
    output_dir = Path("generated_animations")
    output_dir.mkdir(exist_ok=True)
    
    results = {
        "generated": [],
        "excellent": [],  # 8-10
        "good": [],       # 6-8
        "fair": [],       # 4-6
        "poor": []        # 0-4
    }
    
    print(f"\n🚀 Starting batch generation of {len(TOPICS)} animations")
    print(f"Output directory: {output_dir.absolute()}")
    print(f"Estimated cost: ${len(TOPICS) * 0.02:.2f}")
    
    for i, topic in enumerate(TOPICS, 1):
        print(f"\n[{i}/{len(TOPICS)}] {topic}")
        
        # Generate
        animation = generate_animation(topic, client)
        if not animation:
            results["poor"].append({"topic": topic, "error": "Generation failed"})
            continue
        
        # Quick validate
        score, issues = validate_animation_score(animation)
        print(f"Quick validation score: {score:.1f}/10.0")
        
        if issues:
            print("Issues found:")
            for issue in issues[:3]:
                print(f"  - {issue}")
        
        # Save to file
        safe_filename = topic.replace(" ", "_").replace("/", "_").replace("-", "")[:50]
        filepath = output_dir / f"{safe_filename}.json"
        
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(animation, f, indent=2)
        
        result_entry = {
            "topic": topic,
            "file": str(filepath),
            "score": score,
            "issues": len(issues)
        }
        
        results["generated"].append(result_entry)
        
        # Categorize by score
        if score >= 8:
            results["excellent"].append(result_entry)
            print("🌟 EXCELLENT - Ready to use")
        elif score >= 6:
            results["good"].append(result_entry)
            print("✓ GOOD - Minor issues")
        elif score >= 4:
            results["fair"].append(result_entry)
            print("⚠️ FAIR - Needs work")
        else:
            results["poor"].append(result_entry)
            print("❌ POOR - Regenerate")
        
        # Rate limiting (Claude has 50 requests/min limit)
        if i < len(TOPICS):
            time.sleep(1.5)  # ~40 requests/min
    
    # Summary
    print(f"\n{'='*80}")
    print("BATCH GENERATION COMPLETE")
    print(f"{'='*80}")
    print(f"Total generated: {len(results['generated'])}")
    print(f"Excellent (8-10): {len(results['excellent'])} ({len(results['excellent'])/len(TOPICS)*100:.0f}%)")
    print(f"Good (6-8):      {len(results['good'])} ({len(results['good'])/len(TOPICS)*100:.0f}%)")
    print(f"Fair (4-6):      {len(results['fair'])} ({len(results['fair'])/len(TOPICS)*100:.0f}%)")
    print(f"Poor (0-4):      {len(results['poor'])} ({len(results['poor'])/len(TOPICS)*100:.0f}%)")
    
    # Save summary
    summary_file = output_dir / "generation_summary.json"
    with open(summary_file, 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2)
    
    print(f"\nSummary saved to: {summary_file}")
    print("\nNext steps:")
    print("1. Run full validation: python validate_animation.py generated_animations/[filename].json")
    print("2. Review animations in gallery.html")
    print("3. Keep only excellent (8+/10) rated animations")
    print("4. Add to TRAINING_DATASET.json")
    
    if len(results['excellent']) >= len(TOPICS) * 0.7:
        print("\n✅ SUCCESS: 70%+ animations are excellent quality!")
    elif len(results['excellent']) + len(results['good']) >= len(TOPICS) * 0.8:
        print("\n✓ GOOD: 80%+ animations are usable with minor fixes")
    else:
        print("\n⚠️ WARNING: Quality is below target. Consider:")
        print("   - Regenerating poor/fair animations")
        print("   - Adding more examples to the prompt")
        print("   - Manual review and fixing")

if __name__ == "__main__":
    # Check if anthropic is installed
    try:
        import anthropic
    except ImportError:
        print("❌ ERROR: anthropic library not installed")
        print("\nInstall with: pip install anthropic")
        exit(1)
    
    main()
