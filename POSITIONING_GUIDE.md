# Object Positioning System - Complete Guide

## Problem: Misaligned Objects

**Before Fix**: Orbit at (350, 200), Nucleus at (400, 250) → 70px apart! ❌  
**After Fix**: Orbit at (400, 250), Nucleus at (400, 250) → Perfectly aligned! ✅

---

## Solution: 3-Layer System

### 1. **Enhanced AI Prompts** (Better Instructions)
The AI now receives detailed positioning rules with correct examples.

### 2. **Auto-Correction System** (Backend Validation)
Python function automatically fixes common positioning errors before sending to frontend.

### 3. **Layering Rules** (Render Order)
Objects render in order: Background → Main → Foreground for proper depth.

---

## Positioning Rules for AI

### Rule 1: Centered Objects Must Share Coordinates

**✅ CORRECT** - Orbit centered on nucleus:
```json
[
  {
    "id": "nucleus",
    "type": "circle",
    "x": 400,
    "y": 250,
    "radius": 30
  },
  {
    "id": "orbit",
    "type": "ellipse",
    "x": 400,  // ← Same x as nucleus
    "y": 250,  // ← Same y as nucleus
    "radiusX": 90,
    "radiusY": 40
  }
]
```

**❌ WRONG** - Orbit misaligned:
```json
[
  {
    "id": "nucleus",
    "x": 400,
    "y": 250
  },
  {
    "id": "orbit",
    "x": 350,  // ← Different x! Misaligned!
    "y": 200   // ← Different y! Misaligned!
  }
]
```

### Rule 2: Objects on Circumference

Electrons should be positioned ON the orbit, not randomly placed.

**Formula**: 
- Right side: `x = centerX + radius`, `y = centerY`
- Top: `x = centerX`, `y = centerY - radius`
- Left: `x = centerX - radius`, `y = centerY`
- Bottom: `x = centerX`, `y = centerY + radius`

**Example** - Electrons on 90px radius orbit centered at (400, 250):
```json
[
  {
    "id": "electron1",
    "x": 490,  // 400 + 90 (right)
    "y": 250
  },
  {
    "id": "electron2",
    "x": 310,  // 400 - 90 (left)
    "y": 250
  },
  {
    "id": "electron3",
    "x": 400,
    "y": 160   // 250 - 90 (top)
  }
]
```

### Rule 3: Layering (Render Order)

Objects listed **first** render **behind**, objects listed **last** render **in front**.

**✅ CORRECT** - Orbit behind nucleus:
```json
[
  {"id": "orbit", ...},      // Listed first = renders behind
  {"id": "nucleus", ...},    // Listed second = renders in front
  {"id": "electron1", ...}   // Listed last = renders on top
]
```

**Result**: Orbit behind nucleus, electrons on top ✅

**❌ WRONG** - Orbit in front:
```json
[
  {"id": "nucleus", ...},    // Listed first = renders behind
  {"id": "orbit", ...}       // Listed last = renders in front
]
```

**Result**: Orbit covers nucleus ❌

### Rule 4: Grouped Objects

Related objects should share a `group` tag for collision system:

```json
[
  {"id": "orbit1", "group": "atom", ...},
  {"id": "nucleus", "group": "atom", ...},
  {"id": "electron1", "group": "atom", ...}
]
```

This tells the collision system these objects belong together and can overlap.

---

## Auto-Correction System

The backend now has a smart validation function that runs **after AI generation** and **before sending to frontend**.

### What It Fixes:

#### 1. **Misaligned Orbits**
```python
# AI generates:
{"id": "nucleus", "x": 400, "y": 250}
{"id": "orbit", "x": 350, "y": 200}  # Wrong!

# Auto-corrector detects and fixes:
{"id": "orbit", "x": 400, "y": 250}  # ✓ Aligned!
```

#### 2. **Off-Orbit Electrons**
```python
# AI generates:
{"id": "electron1", "x": 425, "y": 270}  # Random position!

# Auto-corrector calculates proper position:
# Orbit radius = 90px, center = (400, 250)
# Electron should be at (490, 250) for right side
{"id": "electron1", "x": 490, "y": 250}  # ✓ On orbit!
```

#### 3. **Out-of-Bounds Objects**
```python
# AI generates:
{"id": "orbit", "x": 50, "y": 100}  # Too far left!

# Auto-corrector centers it:
{"id": "orbit", "x": 400, "y": 250}  # ✓ Centered!
```

### How It Works:

1. **Detects center objects**: Finds "nucleus", "sun", "center", "core" in object IDs
2. **Finds related objects**: Looks for "orbit", "electron", "ring" that should align
3. **Calculates corrections**: Uses math to compute proper positions
4. **Applies fixes**: Updates x,y coordinates before rendering
5. **Logs changes**: Shows what was corrected in server console

### Console Output Example:

```
🔧 Auto-correcting object positions...
  ✓ Aligning orbit1 to nucleus: (350,200) → (400,250)
  ✓ Placing electron1 on orbit: (425,270) → (490,250)
  ✓ Placing electron2 on orbit: (380,230) → (310,250)
✅ Auto-corrected 3 positioning issues
```

---

## Complete Examples

### Atom Structure (Correct Positioning)

```json
[
  // LAYER 1: Background (orbits) - centered at (400, 250)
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
    "strokeDash": [5, 5],
    "group": "atom"
  },
  {
    "id": "orbit2",
    "type": "ellipse",
    "x": 400,
    "y": 250,
    "radiusX": 60,
    "radiusY": 25,
    "fill": "transparent",
    "stroke": "#94a3b8",
    "strokeWidth": 2,
    "strokeDash": [5, 5],
    "group": "atom"
  },
  
  // LAYER 2: Main object (nucleus) - centered at (400, 250)
  {
    "id": "nucleus",
    "type": "circle",
    "x": 400,
    "y": 250,
    "radius": 30,
    "fill": "#ef4444",
    "stroke": "#dc2626",
    "strokeWidth": 2,
    "label": "Nucleus",
    "group": "atom"
  },
  
  // LAYER 3: Foreground (electrons) - on orbit circumference
  {
    "id": "electron1",
    "type": "circle",
    "x": 490,  // 400 + 90 (right on orbit1)
    "y": 250,
    "radius": 8,
    "fill": "#3b82f6",
    "stroke": "#2563eb",
    "strokeWidth": 1,
    "group": "atom"
  },
  {
    "id": "electron2",
    "type": "circle",
    "x": 310,  // 400 - 90 (left on orbit1)
    "y": 250,
    "radius": 8,
    "fill": "#3b82f6",
    "stroke": "#2563eb",
    "strokeWidth": 1,
    "group": "atom"
  },
  {
    "id": "electron3",
    "type": "circle",
    "x": 400,
    "y": 190,  // 250 - 60 (top on orbit2)
    "radius": 8,
    "fill": "#3b82f6",
    "stroke": "#2563eb",
    "strokeWidth": 1,
    "group": "atom"
  },
  {
    "id": "proton_label",
    "type": "text",
    "x": 400,  // Same x as nucleus
    "y": 245,  // Slightly above center
    "text": "P⁺",
    "fontSize": 18,
    "fill": "#ffffff"
  }
]
```

### Solar System (Correct Positioning)

```json
[
  // LAYER 1: Orbit path - centered on sun at (400, 250)
  {
    "id": "earth_orbit",
    "type": "ellipse",
    "x": 400,
    "y": 250,
    "radiusX": 150,
    "radiusY": 100,
    "fill": "transparent",
    "stroke": "#475569",
    "strokeWidth": 1,
    "strokeDash": [8, 4],
    "group": "solar"
  },
  
  // LAYER 2: Sun at center (400, 250)
  {
    "id": "sun",
    "type": "asset",
    "asset": "sun",
    "x": 400,
    "y": 250,
    "scale": 2.5,
    "group": "solar"
  },
  
  // LAYER 3: Earth on orbit (right side: x = 400 + 150 = 550)
  {
    "id": "earth",
    "type": "asset",
    "asset": "earth",
    "x": 550,
    "y": 250,
    "scale": 1.5,
    "group": "solar"
  }
]
```

### Cell Structure (Correct Positioning)

```json
[
  // LAYER 1: Cell membrane - centered at (400, 250)
  {
    "id": "cell_membrane",
    "type": "ellipse",
    "x": 400,
    "y": 250,
    "radiusX": 120,
    "radiusY": 90,
    "fill": "#22c55e",
    "opacity": 0.3,
    "stroke": "#16a34a",
    "strokeWidth": 3,
    "group": "cell"
  },
  
  // LAYER 2: Nucleus - centered at (400, 250)
  {
    "id": "nucleus",
    "type": "circle",
    "x": 400,
    "y": 250,
    "radius": 35,
    "fill": "#3b82f6",
    "stroke": "#2563eb",
    "strokeWidth": 2,
    "label": "Nucleus",
    "group": "cell"
  },
  
  // LAYER 3: Organelles - positioned around center (±50-80px)
  {
    "id": "mitochondria1",
    "type": "ellipse",
    "x": 350,  // 400 - 50 (left)
    "y": 280,  // 250 + 30 (down)
    "radiusX": 20,
    "radiusY": 12,
    "fill": "#f59e0b",
    "stroke": "#ea580c",
    "strokeWidth": 1,
    "group": "cell"
  },
  {
    "id": "mitochondria2",
    "type": "ellipse",
    "x": 450,  // 400 + 50 (right)
    "y": 220,  // 250 - 30 (up)
    "radiusX": 20,
    "radiusY": 12,
    "fill": "#f59e0b",
    "stroke": "#ea580c",
    "strokeWidth": 1,
    "group": "cell"
  },
  {
    "id": "ribosome",
    "type": "circle",
    "x": 380,  // 400 - 20 (left)
    "y": 220,  // 250 - 30 (up)
    "radius": 5,
    "fill": "#a855f7",
    "group": "cell"
  }
]
```

---

## Positioning Checklist

Before generating objects, ask yourself:

### ✅ For Orbits/Rings:
- [ ] Does the orbit have the **same x,y** as its center object?
- [ ] Is the orbit listed **before** the center object (renders behind)?
- [ ] Does the orbit have `"group": "atom"` or similar?

### ✅ For Objects on Orbits:
- [ ] Are electrons/planets positioned **on the circumference**?
- [ ] Did you calculate: `x = centerX ± radius`?
- [ ] Are they distributed around the orbit (0°, 120°, 240° for 3 objects)?

### ✅ For Grouped Objects:
- [ ] Do all related objects have the same `"group"` tag?
- [ ] Are they positioned around a common center point?
- [ ] Is spacing reasonable (±50-100px from center)?

### ✅ For Layering:
- [ ] Are background elements (orbits, fields) listed first?
- [ ] Are main objects (nucleus, sun, cells) listed second?
- [ ] Are foreground details (electrons, labels) listed last?

### ✅ For Labels:
- [ ] Does the label have the **same x,y** as its target object?
- [ ] Is the label slightly offset (y - 5) to avoid overlap?
- [ ] Is `fontSize` readable (18-24 for important labels)?

---

## Testing the System

### Test 1: Atom Structure
**Command**: "explain an atom"

**Expected Objects**:
1. Orbit (ellipse at 400,250, radiusX=90)
2. Nucleus (circle at 400,250, radius=30)
3. Electron1 (circle at 490,250, radius=8)
4. Electron2 (circle at 310,250, radius=8)

**Visual Check**:
- [ ] Orbit is perfectly centered on nucleus ✓
- [ ] Electrons are on orbit line ✓
- [ ] Orbit renders behind nucleus ✓

**Console Check**:
```
🔧 Auto-correcting object positions...
✅ Auto-corrected X positioning issues
```

### Test 2: Solar System
**Command**: "show me the solar system"

**Expected**:
- Sun centered at (400, 250)
- Orbit centered at (400, 250)
- Earth at (550, 250) - on orbit right side

**Visual Check**:
- [ ] Sun in center ✓
- [ ] Orbit perfectly circular around sun ✓
- [ ] Earth on orbit path ✓

### Test 3: Cell Biology
**Command**: "explain a cell"

**Expected**:
- Cell membrane (ellipse at 400,250)
- Nucleus (circle at 400,250)
- Organelles around center (±50-100px)

**Visual Check**:
- [ ] Nucleus centered in membrane ✓
- [ ] Organelles inside membrane ✓
- [ ] Proper layering (membrane → nucleus → organelles) ✓

---

## Technical Details

### Auto-Correction Algorithm

```python
def auto_correct_positioning(objects: list) -> list:
    """
    1. Find center objects (nucleus, sun, center, core)
    2. Find orbits that should align with centers
    3. Calculate proper positions for electrons on orbits
    4. Apply corrections and log changes
    """
    
    # Example correction:
    # If orbit at (350, 200) and nucleus at (400, 250):
    #   → Move orbit to (400, 250)
    
    # If electron at (425, 270) and orbit radius=90, center=(400,250):
    #   → Calculate angle, place on circumference at (490, 250)
```

### Position Calculation Formulas

**Circle circumference points**:
```
x = centerX + radius × cos(angle)
y = centerY + radius × sin(angle)

For 3 evenly spaced electrons:
- Electron1: angle = 0°   → (centerX + radius, centerY)
- Electron2: angle = 120° → (centerX - radius×0.5, centerY + radius×0.866)
- Electron3: angle = 240° → (centerX - radius×0.5, centerY - radius×0.866)
```

**Ellipse circumference points**:
```
x = centerX + radiusX × cos(angle)
y = centerY + radiusY × sin(angle)
```

---

## Summary

The positioning system now has **3 layers of protection**:

1. **📝 Enhanced Prompts**: AI receives detailed rules and correct examples
2. **🔧 Auto-Correction**: Backend validates and fixes positioning errors
3. **🎨 Render Order**: Proper layering ensures visual depth

**Result**: Perfectly aligned atoms, solar systems, cells, and molecules! ✅

Test it now: "explain an atom" should show perfectly centered orbits and electrons on circumference!
