# Fine-Tuning Dataset Examples for Tesseract

This document provides example training data for fine-tuning an LLM to generate high-quality Tesseract visualizations.

## Dataset Format

Each training example consists of:
- **Input**: User prompt + system instructions
- **Output**: Complete JSON visualization specification

---

## Example 1: Gravity (Physics)

### Input:
```
User: Explain gravity
System: Generate a complete visualization with objects, animations, and stages.
```

### Output:
```json
{
  "analysis": {
    "title": "Understanding Gravity",
    "category": "physics",
    "description": "Gravity is a fundamental force that attracts objects with mass toward each other. It explains why apples fall, why we stay on Earth, and how planets orbit stars.",
    "formula": "F = G * (m1 * m2) / r²",
    "duration": 25,
    "elements": ["earth", "apple", "person", "force_arrow", "moon"],
    "process_flow": [
      {
        "scene": "Introduction",
        "time_start": 0,
        "time_end": 8,
        "elements_involved": ["person", "apple"],
        "description": "An apple falls from a tree toward Earth, demonstrating gravitational attraction."
      },
      {
        "scene": "Force Visualization",
        "time_start": 8,
        "time_end": 16,
        "elements_involved": ["earth", "apple", "force_arrow"],
        "description": "Arrows show the invisible gravitational force pulling objects toward Earth's center."
      },
      {
        "scene": "Orbital Motion",
        "time_start": 16,
        "time_end": 25,
        "elements_involved": ["earth", "moon"],
        "description": "The Moon orbits Earth due to gravitational attraction, showing gravity works at large scales."
      }
    ],
    "visual_details": {
      "earth_appearance": "Large blue-green planet with continents visible",
      "person_appearance": "Small stick figure standing on ground",
      "apple_appearance": "Small red sphere above person's head"
    }
  },
  "objects": [
    {
      "id": "earth",
      "type": "asset",
      "asset": "earth",
      "x": 400,
      "y": 380,
      "scale": 2.5,
      "label": "Earth"
    },
    {
      "id": "person",
      "type": "asset",
      "asset": "person",
      "x": 180,
      "y": 420,
      "scale": 0.6
    },
    {
      "id": "apple",
      "type": "asset",
      "asset": "ball",
      "x": 200,
      "y": 150,
      "scale": 0.4,
      "label": "Apple"
    },
    {
      "id": "force_arrow1",
      "type": "arrow",
      "x": 210,
      "y": 200,
      "points": [0, 0, 40, 80],
      "stroke": "#22c55e",
      "strokeWidth": 3,
      "label": "Force"
    },
    {
      "id": "moon",
      "type": "circle",
      "x": 650,
      "y": 200,
      "radius": 25,
      "fill": "#94a3b8",
      "stroke": "#64748b",
      "strokeWidth": 2,
      "label": "Moon"
    }
  ],
  "animations": [
    {
      "target": "person",
      "type": "fade_in",
      "start": 0,
      "duration": 1
    },
    {
      "target": "apple",
      "type": "fade_in",
      "start": 0.5,
      "duration": 1
    },
    {
      "target": "apple",
      "type": "physics",
      "motion": "gravity",
      "start": 2,
      "duration": 3,
      "params": {
        "startX": 200,
        "startY": 150,
        "velocityX": 5,
        "velocityY": 0,
        "gravity": 40
      }
    },
    {
      "target": "earth",
      "type": "fade_in",
      "start": 8,
      "duration": 1
    },
    {
      "target": "force_arrow1",
      "type": "fade_in",
      "start": 10,
      "duration": 1
    },
    {
      "target": "moon",
      "type": "fade_in",
      "start": 16,
      "duration": 1
    },
    {
      "target": "moon",
      "type": "physics",
      "motion": "orbit",
      "start": 17,
      "duration": 8,
      "params": {
        "centerX": 400,
        "centerY": 380,
        "radius": 180,
        "speed": 0.4
      }
    }
  ],
  "stages": [
    {"title": "Falling Apple", "start": 0, "end": 8, "description": "Objects fall to Earth"},
    {"title": "Force Arrows", "start": 8, "end": 16, "description": "Visualizing gravitational force"},
    {"title": "Orbital Motion", "start": 16, "end": 25, "description": "Moon orbits Earth"}
  ],
  "narration": "Gravity is a fundamental force that attracts objects with mass toward each other. Watch as an apple falls from a tree, demonstrating gravitational attraction. Invisible arrows show the force pulling objects toward Earth's center. Finally, the Moon orbits Earth due to this same gravitational force, showing gravity works at all scales."
}
```

---

## Example 2: Photosynthesis (Biology)

### Input:
```
User: How does photosynthesis work?
```

### Output:
```json
{
  "analysis": {
    "title": "Photosynthesis Process",
    "category": "biology",
    "description": "Photosynthesis is the process by which plants convert sunlight, water, and carbon dioxide into glucose and oxygen.",
    "formula": "6CO₂ + 6H₂O + Light → C₆H₁₂O₆ + 6O₂",
    "duration": 20,
    "elements": ["tree", "sun", "water_drops", "co2", "oxygen", "glucose"],
    "process_flow": [
      {
        "scene": "Inputs",
        "time_start": 0,
        "time_end": 8,
        "elements_involved": ["sun", "water_drops", "co2", "tree"],
        "description": "Sunlight, water, and CO2 move toward the plant."
      },
      {
        "scene": "Conversion",
        "time_start": 8,
        "time_end": 14,
        "elements_involved": ["tree"],
        "description": "Inside the leaves, chemical reactions occur."
      },
      {
        "scene": "Outputs",
        "time_start": 14,
        "time_end": 20,
        "elements_involved": ["tree", "glucose", "oxygen"],
        "description": "The plant produces glucose for energy and releases oxygen."
      }
    ]
  },
  "objects": [
    {
      "id": "tree",
      "type": "asset",
      "asset": "tree",
      "x": 400,
      "y": 420,
      "scale": 0.9
    },
    {
      "id": "sun",
      "type": "asset",
      "asset": "sun",
      "x": 650,
      "y": 100,
      "scale": 1.2,
      "label": "Sunlight"
    },
    {
      "id": "water1",
      "type": "asset",
      "asset": "water_drop",
      "x": 200,
      "y": 450,
      "scale": 0.6
    },
    {
      "id": "co2_label",
      "type": "text",
      "x": 150,
      "y": 200,
      "text": "CO₂",
      "fontSize": 24,
      "fill": "#64748b"
    },
    {
      "id": "oxygen_label",
      "type": "text",
      "x": 550,
      "y": 250,
      "text": "O₂",
      "fontSize": 24,
      "fill": "#22c55e"
    },
    {
      "id": "glucose_label",
      "type": "text",
      "x": 400,
      "y": 350,
      "text": "Glucose",
      "fontSize": 20,
      "fill": "#f59e0b"
    }
  ],
  "animations": [
    {
      "target": "tree",
      "type": "fade_in",
      "start": 0,
      "duration": 1
    },
    {
      "target": "sun",
      "type": "fade_in",
      "start": 1,
      "duration": 1
    },
    {
      "target": "water1",
      "type": "fade_in",
      "start": 2,
      "duration": 0.8
    },
    {
      "target": "water1",
      "type": "move",
      "start": 3,
      "duration": 3,
      "toX": 380,
      "toY": 400
    },
    {
      "target": "co2_label",
      "type": "fade_in",
      "start": 2.5,
      "duration": 0.8
    },
    {
      "target": "co2_label",
      "type": "move",
      "start": 3.5,
      "duration": 3,
      "toX": 380,
      "toY": 350
    },
    {
      "target": "tree",
      "type": "pulse",
      "start": 8,
      "duration": 4
    },
    {
      "target": "glucose_label",
      "type": "fade_in",
      "start": 14,
      "duration": 1
    },
    {
      "target": "oxygen_label",
      "type": "fade_in",
      "start": 15,
      "duration": 1
    },
    {
      "target": "oxygen_label",
      "type": "move",
      "start": 16,
      "duration": 3,
      "toX": 650,
      "toY": 180
    }
  ],
  "stages": [
    {"title": "Collecting Inputs", "start": 0, "end": 8},
    {"title": "Light Reaction", "start": 8, "end": 14},
    {"title": "Producing Energy", "start": 14, "end": 20}
  ]
}
```

---

## Example 3: Simple Machine - Lever (Engineering)

### Input:
```
User: Explain how a lever works
```

### Output:
```json
{
  "analysis": {
    "title": "The Lever - Simple Machine",
    "category": "engineering",
    "description": "A lever is a simple machine that amplifies force using a rigid bar and a fulcrum (pivot point). Small effort can move large loads.",
    "formula": "Effort × Effort Arm = Load × Load Arm",
    "duration": 18,
    "elements": ["lever_bar", "fulcrum", "person", "heavy_box"],
    "process_flow": [
      {
        "scene": "Setup",
        "time_start": 0,
        "time_end": 6,
        "elements_involved": ["lever_bar", "fulcrum", "heavy_box"],
        "description": "A heavy box sits on one end of a lever bar balanced on a fulcrum."
      },
      {
        "scene": "Applying Force",
        "time_start": 6,
        "time_end": 14,
        "elements_involved": ["person", "lever_bar", "heavy_box"],
        "description": "A person pushes down on the opposite end, and the heavy box lifts easily."
      }
    ]
  },
  "objects": [
    {
      "id": "ground",
      "type": "asset",
      "asset": "ground",
      "x": 400,
      "y": 450,
      "scale": 2.0
    },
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
      "id": "heavy_box",
      "type": "rect",
      "x": 500,
      "y": 320,
      "width": 60,
      "height": 60,
      "fill": "#ef4444",
      "stroke": "#dc2626",
      "label": "Heavy Load"
    },
    {
      "id": "person",
      "type": "asset",
      "asset": "person",
      "x": 180,
      "y": 420,
      "scale": 0.5
    }
  ],
  "animations": [
    {
      "target": "ground",
      "type": "fade_in",
      "start": 0,
      "duration": 0.5
    },
    {
      "target": "fulcrum",
      "type": "fade_in",
      "start": 1,
      "duration": 0.8
    },
    {
      "target": "lever_bar",
      "type": "fade_in",
      "start": 2,
      "duration": 0.8
    },
    {
      "target": "heavy_box",
      "type": "fade_in",
      "start": 3,
      "duration": 0.8
    },
    {
      "target": "person",
      "type": "fade_in",
      "start": 6,
      "duration": 0.8
    },
    {
      "target": "person",
      "type": "move",
      "start": 7,
      "duration": 2,
      "toX": 180,
      "toY": 390
    },
    {
      "target": "lever_bar",
      "type": "rotate",
      "start": 9,
      "duration": 3,
      "angle": -15,
      "origin": [350, 380]
    },
    {
      "target": "heavy_box",
      "type": "move",
      "start": 9,
      "duration": 3,
      "toX": 500,
      "toY": 280
    }
  ],
  "stages": [
    {"title": "Components", "start": 0, "end": 6},
    {"title": "Force Applied", "start": 6, "end": 14},
    {"title": "Load Lifted", "start": 14, "end": 18}
  ]
}
```

---

## Dataset Collection Guidelines

### 1. **Diversity**
Collect examples from multiple domains:
- Physics (gravity, electricity, magnetism, waves)
- Biology (cells, photosynthesis, ecosystems)
- Chemistry (reactions, states of matter, bonding)
- Math (geometry, algebra visualizations)
- Engineering (machines, forces, circuits)

### 2. **Quality Standards**
- **Accurate scales**: People should be 0.5-0.8, planets 1.5-2.5
- **Proper spacing**: Minimum 100px between objects
- **Scene sequencing**: Clear time windows (0-8s, 8-16s, etc.)
- **Physics usage**: Use physics motion for realistic effects

### 3. **Size Requirements**
For effective fine-tuning:
- **Minimum**: 50-100 examples
- **Recommended**: 200-500 examples
- **Optimal**: 1000+ examples

### 4. **Data Format**
Save as JSONL (one JSON object per line):
```jsonl
{"prompt": "Explain gravity", "completion": {...full_json...}}
{"prompt": "How does photosynthesis work?", "completion": {...full_json...}}
```

### 5. **Cost Estimate**
Using Groq API for data generation:
- ~500 tokens per generation
- $0.05 per 1M tokens (LLaMA 3.3)
- 500 examples ≈ $0.0125 (very cheap!)

---

## Usage

1. **Generate more examples** using the current Tesseract system
2. **Review & curate** to ensure quality
3. **Format as JSONL** for training
4. **Fine-tune** on Groq, OpenAI, or local model
5. **Deploy** improved model back into Tesseract
