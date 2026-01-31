"""
Tesseract V6 - LangGraph Powered Dynamic Visualizations
Uses LangGraph multi-node workflow for AI generation
No hardcoded templates - everything generated dynamically
"""

import json
import re
import math
import logging
import os
from typing import TypedDict, List, Any
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from dotenv import load_dotenv

from langgraph.graph import StateGraph, END
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage

# Load environment variables
load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Tesseract V6 - LangGraph Dynamic Visualizer")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# LangGraph LLM
llm = ChatGroq(
    api_key=os.getenv("GROQ_API_KEY"),
    model="llama-3.3-70b-versatile",
    temperature=0.7
)

class PromptRequest(BaseModel):
    prompt: str

class RelatedTopicsRequest(BaseModel):
    topic: str

class FeedbackRequest(BaseModel):
    rating: int
    comment: str = ""
    prompt: str = ""
    timestamp: str
    animation_data: dict = None

# ==========================================
# LANGGRAPH STATE
# ==========================================

class VisualizationState(TypedDict):
    prompt: str
    analysis: dict
    objects: List[dict]
    animations: List[dict]
    stages: List[dict]
    final_output: dict
    error: str

# ==========================================
# NODE 1: ANALYZE CONCEPT
# ==========================================

ANALYZE_PROMPT = """You are an expert at analyzing educational concepts for visual storytelling.

Analyze this concept and break it into SEQUENTIAL scenes (like a story).

Concept: "{prompt}"

Respond with ONLY valid JSON (no markdown, no explanation):
{{
    "title": "Clear title for the concept",
    "category": "physics|chemistry|biology|math|earth_science|general",
    "description": "2-3 sentence explanation of the concept",
    "formula": "Relevant formula if applicable, or null",
    "key_elements": [
        {{
            "name": "Element name (e.g., Sun, Ball, Person, Molecule)",
            "role": "What this element does",
            "visual_type": "circle|rect|ellipse|arrow|polygon|text",
            "color": "#hexcolor",
            "visual_details": "Specific appearance (e.g., 'orange planet with rings', 'stick figure with arms and legs', 'green leaf with veins')"
        }}
    ],
    "process_flow": [
        {{
            "step": 1,
            "scene_title": "Scene name (e.g., 'Introduction', 'Ball Drops', 'Orbit Demo')",
            "time_start": 0,
            "time_end": 8,
            "description": "What happens in THIS scene only",
            "elements_involved": ["element1", "element2"],
            "motion": "appears|moves_to|transforms|pulses|rotates|disappears"
        }}
    ],
    "duration": 35
}}

CRITICAL RULES:
- Include 8-12 key_elements with DETAILED visual_details
- Create 3-5 SEPARATE scenes (process_flow steps)
- Each scene should be 7-10 seconds long
- Scenes should NOT overlap - one at a time!
- For people: describe as "stick figure" or "simple human shape" with body parts
- For complex objects: describe details (e.g., "car with 4 wheels", "tree with branches")"""

def analyze_concept(state: VisualizationState) -> VisualizationState:
    """Node 1: Analyze the concept"""
    logger.info(f"📊 Node 1: Analyzing: {state['prompt']}")
    
    try:
        response = llm.invoke([
            SystemMessage(content="You analyze educational concepts. Respond with valid JSON only, no markdown."),
            HumanMessage(content=ANALYZE_PROMPT.format(prompt=state['prompt']))
        ])
        
        analysis = parse_json(response.content.strip())
        logger.info(f"✅ Analysis: {analysis.get('title')}, {len(analysis.get('key_elements', []))} elements")
        
        return {**state, "analysis": analysis}
    except Exception as e:
        logger.error(f"❌ Analysis failed: {e}")
        return {**state, "error": str(e)}

# ==========================================
# NODE 2: GENERATE OBJECTS
# ==========================================

OBJECTS_PROMPT = """Create DETAILED visual objects for this visualization.

Canvas: 800x500 pixels (coordinate system)

Analysis:
{analysis}

🎨 HYBRID SYSTEM: Use pre-made assets OR generate custom shapes

**WHEN TO USE ASSETS** (common objects):
- earth, sun, person, water_drop, tree, ground, car, house, ball, cloud, lightbulb
- Use when concept matches these exactly

**WHEN TO GENERATE CUSTOM SHAPES** (concept-specific objects):
- Atoms, molecules, cells, DNA, circuits, gears, levers, pulleys
- Mathematical shapes (triangles, hexagons, fractals)
- Abstract concepts (energy, force fields, waves)
- ANY object not in asset library
- ALWAYS generate custom shapes for unique/specific concepts

**ASSET LIBRARY** (Use only if exact match):
- earth (80x80px): Scale 1.5-3.0 for large planet, 0.8-1.2 for reference
- sun (80x80px): Scale 2.0-4.0 for star, always larger than planets
- person (60x100px): Scale 0.5-0.8 for human scale, ALWAYS much smaller than planets
- water_drop (40x40px): Scale 0.4-0.8 for small objects
- tree (120x150px): Scale 0.6-1.0 for vegetation
- ground (200x50px): Scale 1.0-2.0 for terrain, place at y=450 (bottom)
- car (100x60px): Scale 0.5-0.8 for vehicles
- house (80x80px): Scale 0.7-1.0 for buildings
- ball (50x50px): Scale 0.3-0.6 for small spheres
- cloud (100x60px): Scale 0.8-1.2 for sky objects
- lightbulb (60x80px): Scale 0.5-0.8 for ideas/light

**CUSTOM SHAPE GENERATION** (detailed examples):

1. **Circle**: Simple round objects
   {{"id": "atom_nucleus", "type": "circle", "x": 400, "y": 250, "radius": 30, "fill": "#ef4444", "stroke": "#dc2626", "strokeWidth": 2, "label": "Nucleus"}}

2. **Ellipse**: Ovals, orbits, electron clouds
   {{"id": "electron_cloud", "type": "ellipse", "x": 400, "y": 250, "radiusX": 80, "radiusY": 50, "fill": "#3b82f6", "opacity": 0.3}}

3. **Rectangle**: Boxes, barriers, platforms
   {{"id": "building", "type": "rect", "x": 200, "y": 350, "width": 80, "height": 100, "fill": "#64748b", "stroke": "#475569", "strokeWidth": 2}}

4. **Polygon**: Complex shapes (use points array)
   - Triangle: {{"id": "mountain", "type": "polygon", "points": [0, 60, 50, 0, 100, 60], "x": 300, "y": 400, "fill": "#78716c", "stroke": "#57534e"}}
   - Pentagon: {{"id": "cell", "type": "polygon", "points": [50,0, 100,38, 81,100, 19,100, 0,38], "x": 400, "y": 250, "fill": "#22c55e", "opacity": 0.6}}
   - Hexagon: {{"id": "benzene", "type": "polygon", "points": [50,0, 100,25, 100,75, 50,100, 0,75, 0,25], "x": 350, "y": 200, "fill": "#a855f7"}}
   - DNA helix segment: {{"id": "dna_segment", "type": "polygon", "points": [0,0, 20,10, 20,40, 0,50, -20,40, -20,10], "x": 300, "y": 250, "fill": "#3b82f6"}}

5. **Arrow**: Forces, directions, flows
   {{"id": "force_vector", "type": "arrow", "x": 250, "y": 300, "points": [0,0, 80,50], "stroke": "#22c55e", "strokeWidth": 4, "label": "Force"}}

6. **Line**: Connections, trajectories, axes
   {{"id": "orbit_path", "type": "line", "points": [200,250, 400,250, 600,250], "stroke": "#94a3b8", "strokeWidth": 2, "strokeDash": [5,5]}}

7. **Text**: Labels, formulas, values
   {{"id": "formula", "type": "text", "x": 400, "y": 100, "text": "E = mc²", "fontSize": 28, "fill": "#f59e0b", "fontWeight": "bold"}}

**COMPLEX CUSTOM SHAPES** (for advanced concepts):

- **Atom**: Nucleus (circle) + electron orbits (ellipses) + electrons (small circles)
- **Cell**: Outer membrane (polygon/ellipse) + nucleus (circle) + organelles (small shapes)
- **Circuit**: Wires (lines) + resistor (rectangle) + battery (two parallel lines) + bulb (circle)
- **Lever**: Fulcrum (triangle polygon) + bar (rectangle) + load (rectangle)
- **DNA**: Two parallel wavy lines (multiple line segments) + connecting rungs (short lines)
- **Gear**: Circle + teeth (small rectangles around perimeter)
- **Molecule**: Atoms (circles) + bonds (lines between them)

**CRITICAL POSITIONING RULES** (for accurate alignment):

1. **Universal Center-Orbit-Satellite Pattern**:
   - STEP 1: Create background shapes FIRST (orbits, membranes, fields, rings)
   - STEP 2: Place at center coordinates (e.g., x:400, y:250)
   - STEP 3: Create main object at SAME coordinates
   - STEP 4: Place satellites ON circumference (center ± radius)
   
   **Applies to**:
   - Atoms: orbit(400,250) → nucleus(400,250) → electrons(400±radius, 250)
   - Solar: orbit(400,250) → sun(400,250) → planets(400+radius, 250)
   - Cells: membrane(400,250) → nucleus(400,250) → organelles(400±50, 250±30)
   - Molecules: bonds → atom1 → atom2 (positioned along bond line)

2. **Group Related Objects**:
   Add "group": "identifier" to ALL related objects:
   - Atoms: "group": "atom" for nucleus, orbits, electrons
   - Solar: "group": "solar" for sun, orbits, planets
   - Cells: "group": "cell" for membrane, nucleus, organelles
   - Molecules: "group": "molecule1" for connected atoms

3. **Layering Order** (render depth):
   List objects in this order:
   - FIRST: Background (orbits, membranes, fields, paths) - transparent/dashed
   - MIDDLE: Main objects (nucleus, sun, cell body, atoms)
   - LAST: Foreground (electrons, planets, organelles, labels)

4. **Circumference Positioning Formula**:
   For satellites on circular/elliptical paths:
   ```
   x = centerX + radiusX × cos(angle)
   y = centerY + radiusY × sin(angle)
   
   Distribute evenly:
   - 2 objects: 0°, 180° (x: ±radius, y: 0)
   - 3 objects: 0°, 120°, 240°
   - 4 objects: 0°, 90°, 180°, 270°
   ```

5. **Text Label Positioning**:
   - Labels MUST have same x,y as their target (or slightly offset: y-5)
   - Example: nucleus at (400,250) → label at (400,245)

**UNIVERSAL EXAMPLES**:

Solar System (center-orbit-satellite):
[
  // Background: Orbit centered at (400,250)
  {{"id": "earth_orbit", "type": "ellipse", "x": 400, "y": 250, "radiusX": 150, "radiusY": 100, "fill": "transparent", "stroke": "#475569", "strokeWidth": 1, "strokeDash": [8,4], "group": "solar"}},
  
  // Main: Sun at SAME center (400,250)
  {{"id": "sun", "type": "asset", "asset": "sun", "x": 400, "y": 250, "scale": 2.5, "group": "solar"}},
  
  // Satellite: Earth ON orbit (x = 400+150 = 550)
  {{"id": "earth", "type": "asset", "asset": "earth", "x": 550, "y": 250, "scale": 1.5, "group": "solar"}}
]

Cell Biology (center-orbit-satellite):
[
  // Background: Membrane at center (400,250)
  {{"id": "cell_membrane", "type": "ellipse", "x": 400, "y": 250, "radiusX": 120, "radiusY": 90, "fill": "#22c55e", "opacity": 0.3, "stroke": "#16a34a", "strokeWidth": 3, "group": "cell"}},
  
  // Main: Nucleus at SAME center
  {{"id": "nucleus", "type": "circle", "x": 400, "y": 250, "radius": 35, "fill": "#3b82f6", "stroke": "#2563eb", "group": "cell"}},
  
  // Satellites: Organelles INSIDE membrane (center ± offset)
  {{"id": "mitochondria1", "type": "ellipse", "x": 350, "y": 280, "radiusX": 20, "radiusY": 12, "fill": "#f59e0b", "group": "cell"}},
  {{"id": "ribosome1", "type": "circle", "x": 450, "y": 220, "radius": 5, "fill": "#a855f7", "group": "cell"}}
]

Molecule (connected atoms):
[
  // Atom 1
  {{"id": "atom1", "type": "circle", "x": 300, "y": 250, "radius": 25, "fill": "#3b82f6", "label": "H", "group": "water"}},
  
  // Bond connecting atoms
  {{"id": "bond1", "type": "line", "points": [300,250, 400,250], "stroke": "#64748b", "strokeWidth": 3, "group": "water"}},
  
  // Atom 2 (connected by bond)
  {{"id": "atom2", "type": "circle", "x": 400, "y": 250, "radius": 30, "fill": "#ef4444", "label": "O", "group": "water"}},
  
  // Bond to atom 3
  {{"id": "bond2", "type": "line", "points": [400,250, 500,250], "stroke": "#64748b", "strokeWidth": 3, "group": "water"}},
  
  // Atom 3
  {{"id": "atom3", "type": "circle", "x": 500, "y": 250, "radius": 25, "fill": "#3b82f6", "label": "H", "group": "water"}}
]

**ALIGNMENT CHECKLIST** (universal - applies to ALL animations):
✅ Background shapes (orbits/membranes) have SAME x,y as their center object
✅ Satellites positioned ON circumference (use center ± radius formula)
✅ Background elements listed FIRST, foreground LAST
✅ Related objects have same "group" tag
✅ Labels positioned AT their target object (same x, y-5)
✅ Connected objects (bonds, wires) have endpoints matching object positions
✅ Minimum 100px spacing between unrelated objects

**SIZE & SPACING RULES**:
1. **For Assets** (scale attribute):
   - Sun/Stars: scale 2.5-4.0 (largest)
   - Planets: scale 1.5-2.5 (large)
   - Buildings/Trees: scale 0.7-1.0 (medium)
   - People/Vehicles: scale 0.5-0.8 (small)
   - Small objects: scale 0.3-0.6 (smallest)

2. **For Custom Shapes** (radius/width/height):
   - Large objects: radius 40-80, width/height 80-150
   - Medium objects: radius 20-40, width/height 40-80
   - Small objects: radius 10-20, width/height 20-40
   - Tiny details: radius 5-10, width/height 10-20

3. **Positioning**:
   - Large objects: x: 200-600, y: 200-350, spaced 150-200px apart
   - Ground elements: y: 400-450 (bottom)
   - Sky elements: y: 50-150 (top)
   - People: y: 380-420 (standing on ground)
   - Minimum 100px between object centers

4. **Color Guidelines**:
   - Use vibrant, educational colors: #3b82f6 (blue), #22c55e (green), #ef4444 (red), #f59e0b (amber), #a855f7 (purple)
   - Add stroke for definition: strokeWidth 2-3
   - Use opacity 0.3-0.7 for backgrounds/clouds
   - Label important objects with text

**COLLISION CONTROL**:
Add "collision_allowed": ["id1", "id2"] to objects that SHOULD collide (e.g., ball hitting ground)
Add "group": "atom" to related objects that can overlap (e.g., nucleus + electrons + orbits)

**EXAMPLES**:

Gravity (assets + custom):
[
  {{"id": "earth", "type": "asset", "asset": "earth", "x": 400, "y": 350, "scale": 2.0}},
  {{"id": "person", "type": "asset", "asset": "person", "x": 200, "y": 400, "scale": 0.6}},
  {{"id": "apple", "type": "circle", "x": 220, "y": 200, "radius": 15, "fill": "#ef4444", "stroke": "#dc2626", "strokeWidth": 2, "collision_allowed": ["earth"]}},
  {{"id": "force_arrow", "type": "arrow", "x": 225, "y": 230, "points": [0,0,40,80], "stroke": "#22c55e", "strokeWidth": 3}}
]

Atom (100% custom shapes - CORRECT positioning):
[
  // Orbits first (background) - centered at (400,250)
  {{"id": "orbit1", "type": "ellipse", "x": 400, "y": 250, "radiusX": 90, "radiusY": 40, "fill": "transparent", "stroke": "#94a3b8", "strokeWidth": 2, "strokeDash": [5,5], "group": "atom"}},
  
  // Nucleus at center (400,250)
  {{"id": "nucleus", "type": "circle", "x": 400, "y": 250, "radius": 30, "fill": "#ef4444", "stroke": "#dc2626", "strokeWidth": 2, "label": "Nucleus", "group": "atom"}},
  
  // Electrons ON orbit (x = 400±90)
  {{"id": "electron1", "type": "circle", "x": 490, "y": 250, "radius": 8, "fill": "#3b82f6", "stroke": "#2563eb", "strokeWidth": 1, "group": "atom"}},
  {{"id": "electron2", "type": "circle", "x": 310, "y": 250, "radius": 8, "fill": "#3b82f6", "stroke": "#2563eb", "strokeWidth": 1, "group": "atom"}}
]

Photosynthesis (mixed):
[
  {{"id": "tree", "type": "asset", "asset": "tree", "x": 400, "y": 420, "scale": 0.9}},
  {{"id": "sun", "type": "asset", "asset": "sun", "x": 650, "y": 100, "scale": 1.2}},
  {{"id": "co2", "type": "circle", "x": 150, "y": 200, "radius": 25, "fill": "#64748b", "opacity": 0.6, "label": "CO₂"}},
  {{"id": "oxygen", "type": "circle", "x": 550, "y": 250, "radius": 25, "fill": "#22c55e", "opacity": 0.6, "label": "O₂"}},
  {{"id": "glucose", "type": "polygon", "points": [25,0, 50,15, 50,35, 25,50, 0,35, 0,15], "x": 400, "y": 350, "fill": "#f59e0b", "stroke": "#ea580c", "strokeWidth": 2}}
]

Return ONLY a JSON array with 5-12 objects. ALWAYS create missing objects using custom shapes - NEVER skip objects!"""

def auto_correct_positioning(objects: list) -> list:
    """Universal positioning correction system for ALL animation types"""
    logger.info("🔧 Auto-correcting object positions...")
    
    # Build object lookup and detect groups
    obj_map = {obj['id']: obj for obj in objects}
    groups = {}
    for obj in objects:
        group = obj.get('group')
        if group:
            if group not in groups:
                groups[group] = []
            groups[group].append(obj)
    
    corrections = 0
    
    # STEP 1: Detect center-orbit-satellite patterns (universal)
    center_patterns = {
        'large_circles': [],      # nucleus, sun, planet, cell
        'background_shapes': [],  # orbits, paths, membranes, rings
        'small_satellites': []    # electrons, planets, organelles, moons
    }
    
    for obj in objects:
        obj_type = obj.get('type', '')
        obj_id = obj.get('id', '').lower()
        
        # Large central objects (any type)
        if obj_type in ['circle', 'ellipse'] and obj.get('radius', obj.get('radiusX', 0)) > 25:
            # Check if it's a background element (transparent or dashed stroke)
            if obj.get('fill') == 'transparent' or obj.get('strokeDash'):
                center_patterns['background_shapes'].append(obj)
            else:
                center_patterns['large_circles'].append(obj)
        
        # Background shapes (orbits, membranes, fields)
        elif obj_type in ['ellipse', 'circle'] and (obj.get('fill') == 'transparent' or obj.get('opacity', 1) < 0.5):
            center_patterns['background_shapes'].append(obj)
        
        # Small satellites (electrons, planets, organelles)
        elif obj_type == 'circle' and obj.get('radius', 10) < 20:
            center_patterns['small_satellites'].append(obj)
        
        # Asset-based objects
        elif obj_type == 'asset':
            asset_name = obj.get('asset', '')
            if asset_name in ['sun', 'earth']:
                center_patterns['large_circles'].append(obj)
    
    # STEP 2: Align background shapes to their center objects
    for bg_shape in center_patterns['background_shapes']:
        bg_id = bg_shape.get('id', '').lower()
        bg_group = bg_shape.get('group')
        bg_x = bg_shape.get('x', 400)
        bg_y = bg_shape.get('y', 250)
        
        # Find the center object this belongs to
        center_obj = None
        
        # Method 1: Check group membership
        if bg_group and bg_group in groups:
            for obj in groups[bg_group]:
                if obj['id'] != bg_shape['id'] and obj in center_patterns['large_circles']:
                    center_obj = obj
                    break
        
        # Method 2: Check name similarity (orbit1 → nucleus, earth_orbit → earth)
        if not center_obj:
            for center in center_patterns['large_circles']:
                center_id = center.get('id', '').lower()
                # Check if names share common words
                bg_words = set(bg_id.replace('_', ' ').split())
                center_words = set(center_id.replace('_', ' ').split())
                if bg_words & center_words:  # Common words
                    center_obj = center
                    break
        
        # Method 3: Find closest large object (within 150px)
        if not center_obj:
            min_dist = 150
            for center in center_patterns['large_circles']:
                cx = center.get('x', 400)
                cy = center.get('y', 250)
                dist = ((bg_x - cx)**2 + (bg_y - cy)**2) ** 0.5
                if dist < min_dist:
                    min_dist = dist
                    center_obj = center
        
        # Align background shape to center
        if center_obj:
            center_x = center_obj.get('x', 400)
            center_y = center_obj.get('y', 250)
            if bg_x != center_x or bg_y != center_y:
                logger.info(f"  ✓ Aligning {bg_shape['id']} to {center_obj['id']}: ({bg_x},{bg_y}) → ({center_x},{center_y})")
                bg_shape['x'] = center_x
                bg_shape['y'] = center_y
                corrections += 1
    
    # STEP 3: Place satellites on circumference of background shapes
    for satellite in center_patterns['small_satellites']:
        sat_id = satellite.get('id', '').lower()
        sat_group = satellite.get('group')
        sat_x = satellite.get('x', 0)
        sat_y = satellite.get('y', 0)
        
        # Find the orbit/membrane this belongs to
        orbit_shape = None
        
        # Method 1: Check group membership
        if sat_group and sat_group in groups:
            for obj in groups[sat_group]:
                if obj in center_patterns['background_shapes']:
                    orbit_shape = obj
                    break
        
        # Method 2: Find nearest background shape
        if not orbit_shape:
            min_dist = float('inf')
            for bg in center_patterns['background_shapes']:
                bg_x = bg.get('x', 400)
                bg_y = bg.get('y', 250)
                dist = ((sat_x - bg_x)**2 + (sat_y - bg_y)**2) ** 0.5
                if dist < min_dist:
                    min_dist = dist
                    orbit_shape = bg
        
        # Place satellite on circumference
        if orbit_shape:
            orbit_x = orbit_shape.get('x', 400)
            orbit_y = orbit_shape.get('y', 250)
            radius_x = orbit_shape.get('radiusX', orbit_shape.get('radius', 80))
            radius_y = orbit_shape.get('radiusY', radius_x)
            
            # Check if satellite is far from orbit
            current_dist = ((sat_x - orbit_x)**2 + (sat_y - orbit_y)**2) ** 0.5
            if abs(current_dist - radius_x) > 25:  # More than 25px off
                # Calculate proper position on circumference
                # Extract number from ID for angle distribution
                sat_num = int(''.join(filter(str.isdigit, sat_id)) or '1')
                angle = (sat_num - 1) * 120  # 0°, 120°, 240° for even distribution
                
                new_x = orbit_x + radius_x * math.cos(math.radians(angle))
                new_y = orbit_y + radius_y * math.sin(math.radians(angle))
                
                logger.info(f"  ✓ Placing {satellite['id']} on circumference: ({sat_x},{sat_y}) → ({int(new_x)},{int(new_y)})")
                satellite['x'] = int(new_x)
                satellite['y'] = int(new_y)
                corrections += 1
    
    # STEP 4: Center out-of-bounds objects
    canvas_center_x = 400
    canvas_center_y = 250
    for obj in objects:
        x = obj.get('x', 400)
        y = obj.get('y', 250)
        
        # Check if extremely off-canvas (< 50 or > 750 for x, < 0 or > 500 for y)
        if x < 50 or x > 750 or y < 0 or y > 500:
            obj_type = obj.get('type', '')
            # Don't move ground/sky elements
            if 'ground' not in obj.get('id', '').lower() and y not in range(400, 500):
                logger.info(f"  ✓ Centering out-of-bounds {obj['id']}: ({x},{y}) → ({canvas_center_x},{canvas_center_y})")
                obj['x'] = canvas_center_x
                obj['y'] = canvas_center_y
                corrections += 1
    
    # STEP 5: Align text labels to their target objects
    for obj in objects:
        if obj.get('type') == 'text':
            label = obj.get('label', obj.get('text', ''))
            obj_id = obj.get('id', '').lower()
            
            # Find the object this label belongs to
            target_obj = None
            for other in objects:
                other_id = other.get('id', '').lower()
                if other['id'] != obj['id'] and other_id in obj_id:
                    target_obj = other
                    break
            
            if target_obj:
                target_x = target_obj.get('x', 400)
                target_y = target_obj.get('y', 250)
                # Align label to target (slightly offset)
                if abs(obj.get('x', 0) - target_x) > 20 or abs(obj.get('y', 0) - target_y) > 20:
                    logger.info(f"  ✓ Aligning label {obj['id']} to {target_obj['id']}: → ({target_x},{target_y - 5})")
                    obj['x'] = target_x
                    obj['y'] = target_y - 5  # Slightly above
                    corrections += 1
    
    if corrections > 0:
        logger.info(f"✅ Auto-corrected {corrections} positioning issues")
    else:
        logger.info("✅ No positioning corrections needed")
    
    return objects

def generate_objects(state: VisualizationState) -> VisualizationState:
    """Node 2: Generate objects"""
    logger.info("🎨 Node 2: Generating objects")
    
    if state.get("error"):
        return state
    
    try:
        response = llm.invoke([
            SystemMessage(content="You create visual objects. Return a JSON array only."),
            HumanMessage(content=OBJECTS_PROMPT.format(analysis=json.dumps(state['analysis'], indent=2)))
        ])
        
        objects = parse_json(response.content.strip())
        if isinstance(objects, dict):
            objects = objects.get('objects', [objects])
        if not isinstance(objects, list):
            objects = [objects]
        
        # Auto-correct positioning issues
        objects = auto_correct_positioning(objects)
        
        logger.info(f"✅ Generated {len(objects)} objects")
        return {**state, "objects": objects}
    except Exception as e:
        logger.error(f"❌ Objects failed: {e}")
        return {**state, "error": str(e)}

# ==========================================
# NODE 3: GENERATE ANIMATIONS
# ==========================================

ANIMATIONS_PROMPT = """Create SEQUENTIAL animations that tell a story scene-by-scene.

Objects (assets AND custom shapes):
{objects}

Process flow (SCENES):
{process_flow}

Duration: {duration} seconds

**ANIMATION TYPES** (works with assets AND custom shapes):

1. **Basic Animations**:
   - fade_in: {{target:"obj_id", type:"fade_in", start:0, duration:1}}
   - fade_out: {{target:"obj_id", type:"fade_out", start:5, duration:1}}
   - move: {{target:"obj_id", type:"move", start:2, duration:3, toX:500, toY:300}}
   - scale: {{target:"obj_id", type:"scale", start:1, duration:2, scale:1.5}}
   - pulse: {{target:"obj_id", type:"pulse", start:0, duration:4}}
   - rotate: {{target:"obj_id", type:"rotate", start:3, duration:2, angle:45, origin:[x,y]}}
   - path: {{target:"obj_id", type:"path", start:2, duration:5, path:[[x1,y1],[x2,y2],[x3,y3]]}}

2. **Physics Animations** (realistic motion):
   - Gravity: {{target:"apple", type:"physics", motion:"gravity", start:2, duration:3, params:{{startX:220, startY:150, velocityX:5, velocityY:0, gravity:40}}}}
   - Orbit: {{target:"electron", type:"physics", motion:"orbit", start:5, duration:8, params:{{centerX:400, centerY:250, radius:80, speed:0.8}}}}
   - Pendulum: {{target:"weight", type:"physics", motion:"pendulum", start:0, duration:10, params:{{pivotX:400, pivotY:100, length:150, angle:45}}}}
   - Spring: {{target:"mass", type:"physics", motion:"spring", start:3, duration:6, params:{{startY:200, restY:300, amplitude:80, frequency:2}}}}
   - Wave: {{target:"particle", type:"physics", motion:"wave", start:0, duration:8, params:{{startX:100, amplitude:50, frequency:0.5, speed:60}}}}
   - Bezier: {{target:"obj", type:"physics", motion:"bezier", start:1, duration:4, params:{{controlPoints:[[x1,y1],[x2,y2],[x3,y3]]}}}}

**SEQUENCING RULES**:
1. Each SCENE should have its own time window
2. Scene 1: time 0-8 seconds
3. Scene 2: time 8-16 seconds
4. Scene 3: time 16-24 seconds (if needed)
5. Fade in objects at scene start, animate within scene, fade out before next scene

**ANIMATION STRATEGY**:
- Atoms/molecules: Use orbit + rotate for electrons/bonds
- Biological cells: Use pulse + scale for growth/division
- Chemical reactions: Use move + fade for reactants→products
- Forces/vectors: Use move arrows from object to target
- Waves/oscillations: Use wave or pendulum motion
- Falling objects: Use gravity physics
- Collisions: Mark with collision_allowed in objects

**EXAMPLES**:

Atom structure (custom shapes with physics):
[
  {{target:"electron1", type:"fade_in", start:0, duration:1}},
  {{target:"electron1", type:"physics", motion:"orbit", start:1, duration:10, params:{{centerX:400, centerY:250, radius:80, speed:0.6}}}},
  {{target:"electron2", type:"physics", motion:"orbit", start:1, duration:10, params:{{centerX:400, centerY:250, radius:80, speed:0.6, startAngle:180}}}},
  {{target:"nucleus", type:"pulse", start:5, duration:3}}
]

Cell division (custom polygons):
[
  {{target:"cell_membrane", type:"fade_in", start:0, duration:1}},
  {{target:"cell_membrane", type:"pulse", start:2, duration:4}},
  {{target:"cell_membrane", type:"scale", start:6, duration:3, scale:1.3}},
  {{target:"nucleus", type:"move", start:8, duration:2, toX:350, toY:250}},
  {{target:"nucleus2", type:"fade_in", start:8, duration:1}},
  {{target:"nucleus2", type:"move", start:8, duration:2, toX:450, toY:250}}
]

Chemical reaction (mixed shapes):
[
  {{target:"reactant1", type:"fade_in", start:0, duration:1}},
  {{target:"reactant2", type:"fade_in", start:0, duration:1}},
  {{target:"reactant1", type:"move", start:2, duration:3, toX:380, toY:250}},
  {{target:"reactant2", type:"move", start:2, duration:3, toX:420, toY:250}},
  {{target:"reactant1", type:"fade_out", start:5, duration:0.5}},
  {{target:"reactant2", type:"fade_out", start:5, duration:0.5}},
  {{target:"product", type:"fade_in", start:5.5, duration:1}},
  {{target:"product", type:"pulse", start:6.5, duration:2}}
]

Return ONLY a JSON array of 8-20 animations. SEQUENCE scenes properly - use {process_flow} timing!"""

def generate_animations(state: VisualizationState) -> VisualizationState:
    """Node 3: Generate animations"""
    logger.info("🎬 Node 3: Generating animations")
    
    if state.get("error"):
        return state
    
    try:
        analysis = state['analysis']
        
        response = llm.invoke([
            SystemMessage(content="You create animations. Return a JSON array only."),
            HumanMessage(content=ANIMATIONS_PROMPT.format(
                objects=json.dumps(state['objects'], indent=2),
                process_flow=json.dumps(analysis.get('process_flow', []), indent=2),
                duration=analysis.get('duration', 35)
            ))
        ])
        
        animations = parse_json(response.content.strip())
        if isinstance(animations, dict):
            animations = animations.get('animations', [animations])
        if not isinstance(animations, list):
            animations = [animations]
        
        logger.info(f"✅ Generated {len(animations)} animations")
        return {**state, "animations": animations}
    except Exception as e:
        logger.error(f"❌ Animations failed: {e}")
        return {**state, "error": str(e)}

# ==========================================
# NODE 4: GENERATE STAGES
# ==========================================

STAGES_PROMPT = """Create timeline stages matching the scenes from process flow.

Process (SCENES):
{process_flow}

Duration: {duration} seconds

Each stage should match a scene:
- Scene 1 → Stage 1 (0 to scene1_end)
- Scene 2 → Stage 2 (scene1_end to scene2_end)
- etc.

Return ONLY a JSON array matching the scenes:
[
  {{"title": "Scene 1 Title", "start": 0, "end": 8, "description": "What happens in scene 1"}},
  {{"title": "Scene 2 Title", "start": 8, "end": 16, "description": "What happens in scene 2"}},
  ...
]"""

def generate_stages(state: VisualizationState) -> VisualizationState:
    """Node 4: Generate stages"""
    logger.info("📑 Node 4: Generating stages")
    
    if state.get("error"):
        return state
    
    try:
        analysis = state['analysis']
        duration = analysis.get('duration', 35)
        
        response = llm.invoke([
            SystemMessage(content="You create timeline stages. Return a JSON array only."),
            HumanMessage(content=STAGES_PROMPT.format(
                process_flow=json.dumps(analysis.get('process_flow', []), indent=2),
                duration=duration
            ))
        ])
        
        stages = parse_json(response.content.strip())
        if isinstance(stages, dict):
            stages = stages.get('stages', [stages])
        if not isinstance(stages, list):
            stages = [stages]
        
        logger.info(f"✅ Generated {len(stages)} stages")
        return {**state, "stages": stages}
    except Exception as e:
        logger.error(f"❌ Stages failed: {e}")
        duration = state['analysis'].get('duration', 35)
        return {**state, "stages": [
            {"title": "Introduction", "start": 0, "end": duration * 0.25, "description": "Setup"},
            {"title": "Process", "start": duration * 0.25, "end": duration * 0.75, "description": "Main"},
            {"title": "Conclusion", "start": duration * 0.75, "end": duration, "description": "Summary"}
        ]}

# ==========================================
# NODE 5: COMPILE OUTPUT
# ==========================================

def compile_output(state: VisualizationState) -> VisualizationState:
    """Node 5: Compile final output with scene-based sequencing"""
    logger.info("📦 Node 5: Compiling output")
    
    analysis = state.get('analysis', {})
    objects = state.get('objects', [])
    animations = state.get('animations', [])
    process_flow = analysis.get('process_flow', [])
    
    logger.info(f"🔍 Process flow has {len(process_flow)} scenes")
    logger.info(f"🔍 Input: {len(animations)} animations to filter")
    
    # Get valid object IDs
    valid_ids = {obj.get('id') for obj in objects if obj.get('id')}
    
    # Use all animations without scene filtering for now
    # Scene filtering was too aggressive and removed all animations
    scene_animations = [a for a in animations if a.get('target') in valid_ids]
    
    # Add fade_in for objects not yet animated
    animated_ids = {a.get('target') for a in scene_animations}
    for i, obj in enumerate(objects):
        obj_id = obj.get('id')
        if obj_id and obj_id not in animated_ids:
            scene_animations.append({
                "target": obj_id,
                "type": "fade_in",
                "start": i * 0.3,
                "duration": 0.8
            })

    
    # Sort by start time
    scene_animations.sort(key=lambda a: a.get('start', 0))
    
    # Generate narration text
    narration = f"{analysis.get('description', '')} "
    if process_flow:
        for scene in process_flow:
            narration += f"{scene.get('description', '')} "
    
    final = {
        "title": analysis.get('title', state['prompt']),
        "category": analysis.get('category', 'general'),
        "description": analysis.get('description', ''),
        "formula": analysis.get('formula'),
        "duration": analysis.get('duration', 35),
        "background": "#0f172a",
        "objects": objects,
        "animations": scene_animations,
        "stages": state.get('stages', []),
        "narration": narration.strip()
    }
    
    logger.info(f"✅ Final: {len(final['objects'])} objects, {len(final['animations'])} animations")
    return {**state, "final_output": final}

# ==========================================
# HELPER: PARSE JSON
# ==========================================

def parse_json(content: str) -> Any:
    """Parse JSON from LLM response"""
    # Direct parse
    try:
        return json.loads(content)
    except:
        pass
    
    # From code block
    match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', content)
    if match:
        try:
            return json.loads(match.group(1))
        except:
            pass
    
    # Find array
    try:
        start = content.find('[')
        end = content.rfind(']') + 1
        if start != -1 and end > start:
            return json.loads(content[start:end])
    except:
        pass
    
    # Find object
    try:
        start = content.find('{')
        end = content.rfind('}') + 1
        if start != -1 and end > start:
            return json.loads(content[start:end])
    except:
        pass
    
    raise ValueError(f"Could not parse JSON")

# ==========================================
# BUILD LANGGRAPH WORKFLOW
# ==========================================

def build_workflow():
    """Build LangGraph workflow"""
    workflow = StateGraph(VisualizationState)
    
    # Add nodes
    workflow.add_node("analyze", analyze_concept)
    workflow.add_node("objects", generate_objects)
    workflow.add_node("animations", generate_animations)
    workflow.add_node("stages", generate_stages)
    workflow.add_node("compile", compile_output)
    
    # Entry point
    workflow.set_entry_point("analyze")
    
    # Edges
    workflow.add_edge("analyze", "objects")
    workflow.add_edge("objects", "animations")
    workflow.add_edge("animations", "stages")
    workflow.add_edge("stages", "compile")
    workflow.add_edge("compile", END)
    
    return workflow.compile()

# Create workflow
viz_workflow = build_workflow()

# ==========================================
# API ENDPOINTS
# ==========================================

@app.post("/api/related-topics")
async def get_related_topics(request: RelatedTopicsRequest):
    """Generate 3 related topics based on user's input"""
    if not request.topic.strip():
        # Return default topics if no input
        return {
            "topics": [
                "Gravity and Motion",
                "Photosynthesis",
                "Water Cycle"
            ]
        }
    
    try:
        prompt = f"""Given the topic: "{request.topic}"

Suggest 3 related educational topics that would be interesting to learn about next. 
These should be:
- Closely related to the given topic
- Progressively more advanced or connected concepts
- Suitable for visual animation

Respond with ONLY a JSON array of 3 topic names (no explanation, no markdown):
["Topic 1", "Topic 2", "Topic 3"]

Examples:
- If topic is "Gravity": ["Newton's Laws", "Orbital Mechanics", "Gravitational Waves"]
- If topic is "Cell": ["Mitosis", "Cell Membrane Transport", "Cellular Respiration"]
- If topic is "Photosynthesis": ["Cellular Respiration", "Carbon Cycle", "Chloroplast Structure"]"""

        response = llm.invoke([
            SystemMessage(content="You suggest related educational topics. Respond with valid JSON array only."),
            HumanMessage(content=prompt)
        ])
        
        content = response.content.strip()
        # Remove markdown code blocks if present
        content = content.replace('```json', '').replace('```', '').strip()
        
        topics = json.loads(content)
        
        # Ensure we have exactly 3 topics
        if not isinstance(topics, list):
            topics = ["Newton's Laws", "Energy Transfer", "Wave Motion"]
        
        topics = topics[:3]  # Limit to 3
        
        # Fill with defaults if needed
        while len(topics) < 3:
            topics.append("Physics Concepts")
        
        logger.info(f"✅ Related topics for '{request.topic}': {topics}")
        
        return {"topics": topics}
        
    except Exception as e:
        logger.error(f"❌ Failed to generate related topics: {e}")
        # Return safe defaults
        return {
            "topics": [
                "Newton's Laws",
                "Energy Transfer", 
                "Wave Motion"
            ]
        }

@app.post("/api/generate")
async def generate(request: PromptRequest):
    """Generate visualization via LangGraph"""
    if not request.prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt required")
    
    logger.info(f"🚀 LangGraph workflow for: {request.prompt}")
    
    try:
        initial: VisualizationState = {
            "prompt": request.prompt,
            "analysis": {},
            "objects": [],
            "animations": [],
            "stages": [],
            "final_output": {},
            "error": ""
        }
        
        result = viz_workflow.invoke(initial)
        
        if result.get("error"):
            raise Exception(result["error"])
        
        return result.get("final_output", {})
        
    except Exception as e:
        logger.error(f"❌ Failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/feedback")
async def save_feedback(feedback: FeedbackRequest):
    """
    Save user feedback for reinforcement learning
    This data can be used to fine-tune the model later
    """
    try:
        # Create feedback directory if it doesn't exist
        feedback_dir = "feedback_data"
        os.makedirs(feedback_dir, exist_ok=True)
        
        # Load existing feedback or create new list
        feedback_file = os.path.join(feedback_dir, "user_feedback.json")
        feedback_list = []
        
        if os.path.exists(feedback_file):
            try:
                with open(feedback_file, 'r', encoding='utf-8') as f:
                    feedback_list = json.load(f)
            except Exception as e:
                logger.warning(f"Could not load existing feedback: {e}")
                feedback_list = []
        
        # Add new feedback
        feedback_entry = {
            "rating": feedback.rating,
            "comment": feedback.comment,
            "prompt": feedback.prompt,
            "timestamp": feedback.timestamp,
            "animation_data": feedback.animation_data
        }
        feedback_list.append(feedback_entry)
        
        # Save updated feedback
        with open(feedback_file, 'w', encoding='utf-8') as f:
            json.dump(feedback_list, f, indent=2, ensure_ascii=False)
        
        logger.info(f"✅ Feedback saved: Rating {feedback.rating}/5 for '{feedback.prompt}'")
        
        # Also save to a training-ready format
        training_file = os.path.join(feedback_dir, "training_feedback.jsonl")
        with open(training_file, 'a', encoding='utf-8') as f:
            training_entry = {
                "prompt": feedback.prompt,
                "rating": feedback.rating,
                "quality_score": feedback.rating / 5.0,  # Normalized score
                "comment": feedback.comment,
                "timestamp": feedback.timestamp
            }
            f.write(json.dumps(training_entry, ensure_ascii=False) + '\n')
        
        return {
            "status": "success",
            "message": "Feedback saved successfully",
            "total_feedback": len(feedback_list)
        }
        
    except Exception as e:
        logger.error(f"❌ Failed to save feedback: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/feedback/stats")
async def get_feedback_stats():
    """
    Get statistics about collected feedback
    """
    try:
        feedback_file = "feedback_data/user_feedback.json"
        
        if not os.path.exists(feedback_file):
            return {
                "total_feedback": 0,
                "average_rating": 0,
                "rating_distribution": {}
            }
        
        with open(feedback_file, 'r', encoding='utf-8') as f:
            feedback_list = json.load(f)
        
        if not feedback_list:
            return {
                "total_feedback": 0,
                "average_rating": 0,
                "rating_distribution": {}
            }
        
        # Calculate statistics
        total = len(feedback_list)
        ratings = [f['rating'] for f in feedback_list]
        avg_rating = sum(ratings) / total
        
        rating_dist = {}
        for i in range(1, 6):
            rating_dist[str(i)] = ratings.count(i)
        
        return {
            "total_feedback": total,
            "average_rating": round(avg_rating, 2),
            "rating_distribution": rating_dist
        }
        
    except Exception as e:
        logger.error(f"❌ Failed to get feedback stats: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
async def root():
    return FileResponse("frontend/homepage.html")

@app.get("/app")
async def app_page():
    return FileResponse("frontend/index.html")

# Mount static files (works differently in Vercel)
try:
    app.mount("/frontend", StaticFiles(directory="frontend"), name="frontend")
except Exception as e:
    logger.warning(f"Static files mounting skipped: {e}")

if __name__ == "__main__":
    import uvicorn
    logger.info("🚀 Tesseract V6 - LangGraph Dynamic Visualizer")
    logger.info("📊 Workflow: Analyze → Objects → Animations → Stages → Compile")
    uvicorn.run(app, host="0.0.0.0", port=8000)
