# Custom Shape Generation Enhancement

## Problem Solved

Previously, the AI was **over-relying on pre-made SVG assets** and missing objects when concepts didn't match the asset library. This caused incomplete visualizations for:
- Atoms, molecules, cells
- Mathematical shapes (triangles, hexagons)
- Circuit components
- Abstract concepts (force fields, energy)

## Solution: Smart Hybrid System

The AI now uses **intelligent decision-making**:
- ✅ **Use assets** when concept matches exactly (earth, sun, person, tree, etc.)
- ✅ **Generate custom shapes** for unique/specific concepts (atoms, DNA, circuits, etc.)
- ✅ **Mix both** for comprehensive visualizations

---

## Custom Shape Types

### 1. **Circle** - Simple round objects
```json
{
  "id": "atom_nucleus",
  "type": "circle",
  "x": 400,
  "y": 250,
  "radius": 30,
  "fill": "#ef4444",
  "stroke": "#dc2626",
  "strokeWidth": 2,
  "label": "Nucleus"
}
```

### 2. **Ellipse** - Ovals, orbits, electron clouds
```json
{
  "id": "electron_cloud",
  "type": "ellipse",
  "x": 400,
  "y": 250,
  "radiusX": 80,
  "radiusY": 50,
  "fill": "#3b82f6",
  "opacity": 0.3
}
```

### 3. **Rectangle** - Boxes, barriers, platforms
```json
{
  "id": "building",
  "type": "rect",
  "x": 200,
  "y": 350,
  "width": 80,
  "height": 100,
  "fill": "#64748b",
  "stroke": "#475569",
  "strokeWidth": 2
}
```

### 4. **Polygon** - Complex shapes
```json
// Triangle
{
  "id": "mountain",
  "type": "polygon",
  "points": [0, 60, 50, 0, 100, 60],
  "x": 300,
  "y": 400,
  "fill": "#78716c",
  "stroke": "#57534e"
}

// Pentagon (cell)
{
  "id": "cell",
  "type": "polygon",
  "points": [50,0, 100,38, 81,100, 19,100, 0,38],
  "x": 400,
  "y": 250,
  "fill": "#22c55e",
  "opacity": 0.6
}

// Hexagon (benzene ring)
{
  "id": "benzene",
  "type": "polygon",
  "points": [50,0, 100,25, 100,75, 50,100, 0,75, 0,25],
  "x": 350,
  "y": 200,
  "fill": "#a855f7"
}
```

### 5. **Arrow** - Forces, directions, flows
```json
{
  "id": "force_vector",
  "type": "arrow",
  "x": 250,
  "y": 300,
  "points": [0,0, 80,50],
  "stroke": "#22c55e",
  "strokeWidth": 4,
  "label": "Force"
}
```

### 6. **Line** - Connections, trajectories
```json
{
  "id": "orbit_path",
  "type": "line",
  "points": [200,250, 400,250, 600,250],
  "stroke": "#94a3b8",
  "strokeWidth": 2,
  "strokeDash": [5,5]
}
```

### 7. **Text** - Labels, formulas
```json
{
  "id": "formula",
  "type": "text",
  "x": 400,
  "y": 100,
  "text": "E = mc²",
  "fontSize": 28,
  "fill": "#f59e0b",
  "fontWeight": "bold"
}
```

---

## Complex Shape Examples

### Atom Structure
```json
[
  {
    "id": "nucleus",
    "type": "circle",
    "x": 400,
    "y": 250,
    "radius": 30,
    "fill": "#ef4444",
    "stroke": "#dc2626",
    "strokeWidth": 2,
    "label": "Nucleus"
  },
  {
    "id": "electron1",
    "type": "circle",
    "x": 480,
    "y": 250,
    "radius": 8,
    "fill": "#3b82f6",
    "stroke": "#2563eb",
    "strokeWidth": 1
  },
  {
    "id": "orbit1",
    "type": "ellipse",
    "x": 400,
    "y": 250,
    "radiusX": 90,
    "radiusY": 40,
    "fill": "transparent",
    "stroke": "#94a3b8",
    "strokeWidth": 2,
    "strokeDash": [5,5]
  }
]
```

### Cell Biology
```json
[
  {
    "id": "cell_membrane",
    "type": "ellipse",
    "x": 400,
    "y": 250,
    "radiusX": 100,
    "radiusY": 80,
    "fill": "#22c55e",
    "opacity": 0.4,
    "stroke": "#16a34a",
    "strokeWidth": 3
  },
  {
    "id": "nucleus",
    "type": "circle",
    "x": 400,
    "y": 250,
    "radius": 35,
    "fill": "#3b82f6",
    "stroke": "#2563eb",
    "strokeWidth": 2,
    "label": "Nucleus"
  },
  {
    "id": "mitochondria",
    "type": "ellipse",
    "x": 350,
    "y": 280,
    "radiusX": 20,
    "radiusY": 12,
    "fill": "#f59e0b",
    "stroke": "#ea580c",
    "strokeWidth": 1
  }
]
```

### Chemical Reaction
```json
[
  {
    "id": "reactant1",
    "type": "circle",
    "x": 200,
    "y": 250,
    "radius": 30,
    "fill": "#3b82f6",
    "stroke": "#2563eb",
    "strokeWidth": 2,
    "label": "H₂"
  },
  {
    "id": "reactant2",
    "type": "circle",
    "x": 320,
    "y": 250,
    "radius": 30,
    "fill": "#ef4444",
    "stroke": "#dc2626",
    "strokeWidth": 2,
    "label": "O₂"
  },
  {
    "id": "bond_arrow",
    "type": "arrow",
    "x": 350,
    "y": 250,
    "points": [0,0, 80,0],
    "stroke": "#22c55e",
    "strokeWidth": 3
  },
  {
    "id": "product",
    "type": "polygon",
    "points": [25,0, 50,20, 25,40, 0,20],
    "x": 480,
    "y": 230,
    "fill": "#06b6d4",
    "stroke": "#0891b2",
    "strokeWidth": 2,
    "label": "H₂O"
  }
]
```

### Simple Machine (Lever)
```json
[
  {
    "id": "fulcrum",
    "type": "polygon",
    "points": [0, 30, 30, 0, 60, 30],
    "x": 350,
    "y": 380,
    "fill": "#475569",
    "stroke": "#1e293b"
  },
  {
    "id": "lever_bar",
    "type": "rect",
    "x": 200,
    "y": 380,
    "width": 400,
    "height": 15,
    "fill": "#7c3aed",
    "stroke": "#6d28d9",
    "cornerRadius": 3
  },
  {
    "id": "load",
    "type": "rect",
    "x": 500,
    "y": 320,
    "width": 60,
    "height": 60,
    "fill": "#ef4444",
    "stroke": "#dc2626",
    "label": "Heavy Load"
  }
]
```

---

## Sizing Guidelines

### For Assets (scale attribute)
- Sun/Stars: scale 2.5-4.0
- Planets: scale 1.5-2.5
- Buildings/Trees: scale 0.7-1.0
- People/Vehicles: scale 0.5-0.8
- Small objects: scale 0.3-0.6

### For Custom Shapes (radius/width/height)
- **Large objects**: radius 40-80, width/height 80-150
- **Medium objects**: radius 20-40, width/height 40-80
- **Small objects**: radius 10-20, width/height 20-40
- **Tiny details**: radius 5-10, width/height 10-20

---

## Animation with Custom Shapes

All animation types work with custom shapes:

### Physics Animations
```json
// Electron orbiting nucleus
{
  "target": "electron1",
  "type": "physics",
  "motion": "orbit",
  "start": 1,
  "duration": 10,
  "params": {
    "centerX": 400,
    "centerY": 250,
    "radius": 80,
    "speed": 0.6
  }
}

// Cell growing
{
  "target": "cell_membrane",
  "type": "pulse",
  "start": 2,
  "duration": 4
}

// Molecules colliding
{
  "target": "reactant1",
  "type": "move",
  "start": 2,
  "duration": 3,
  "toX": 380,
  "toY": 250
}
```

---

## Color Palette

Use vibrant, educational colors:
- **Blue**: `#3b82f6` (primary, atoms, water)
- **Green**: `#22c55e` (biology, success, growth)
- **Red**: `#ef4444` (energy, heat, danger)
- **Amber**: `#f59e0b` (light, energy, glucose)
- **Purple**: `#a855f7` (chemistry, abstract)
- **Cyan**: `#06b6d4` (cold, ice, compounds)
- **Gray**: `#64748b` (structures, neutral)

Always add:
- `stroke`: 2-3px for definition
- `strokeWidth`: 2-3
- `opacity`: 0.3-0.7 for backgrounds/clouds

---

## Testing Examples

### Test 1: "Explain an atom"
**Expected objects**:
- Nucleus (circle, red, radius 30)
- Electrons (small circles, blue, radius 8)
- Orbits (ellipses, dashed stroke)
- Proton labels (text)

### Test 2: "How does a cell divide?"
**Expected objects**:
- Cell membrane (ellipse, green, semi-transparent)
- Nucleus (circle, blue)
- Chromosomes (polygons, purple)
- Dividing line (line, dashed)

### Test 3: "Explain chemical bonding"
**Expected objects**:
- Atoms (circles, different colors)
- Bonds (lines between atoms)
- Electron pairs (small circles near bonds)
- Product molecule (grouped shapes)

### Test 4: "How does a lever work?"
**Expected objects**:
- Fulcrum (triangle polygon)
- Lever bar (rectangle)
- Load (rectangle with label)
- Force arrows

---

## Key Improvements

✅ **No more missing objects** - AI generates custom shapes when assets don't match
✅ **Concept-specific visuals** - Tailored shapes for each topic (atoms, cells, circuits)
✅ **Rich detail** - Polygons, labels, multiple colors for complex structures
✅ **Physics compatibility** - Custom shapes work with all animation types
✅ **Educational clarity** - Proper sizing, colors, and labels

---

## Backend Changes

Updated `server.py` prompts:
1. **OBJECTS_PROMPT**: Added extensive custom shape examples and guidelines
2. **ANIMATIONS_PROMPT**: Added animation strategies for custom shapes
3. Clear decision tree: Use assets → exact match, Generate shapes → unique concepts

Try it now: "explain an atom" or "how does photosynthesis work" or "show me a simple circuit"
