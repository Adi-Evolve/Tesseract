# 📘 Tesseract - Project Postmortem & Comprehensive Guide

## 🚀 Project Overview

**Tesseract** is an advanced AI-powered educational visualization system designed to transform complex concepts into animated, interactive visual explanations. Unlike traditional static diagrams or pre-rendered videos, Tesseract generates visualizations *dynamically* in real-time using large language models (LLMs) and a high-performance WebGL rendering engine.

### Core Philosophy
*   **Dynamic Generation**: No hardcoded templates. Every animation is created from scratch based on the user's specific query.
*   **Hybrid Visualization**: Combines high-quality pre-made assets (SVG) with AI-generated shapes and physics-based motion.
*   **Multi-Modal Learning**: visual animation + text explanation + voice narration.

---

## 🛠️ Technology Stack

### Backend (Python)
*   **FastAPI**: High-performance async web framework for the API.
*   **LangGraph**: Cyclic state machine library for orchestrating the multi-step AI workflow.
*   **LangChain**: Framework for interacting with LLMs.
*   **Groq API**: Ultra-fast inference engine running **LLaMA 3.3 70B Versatile**.
*   **Uvicorn**: ASGI server.

### Frontend (Web)
*   **HTML5 / CSS3**: Modern, responsive UI with "glass-morphism" design.
*   **PixiJS (v7.4.2)**: 2D WebGL rendering engine for smooth 60fps animations.
*   **Web Speech API**: Native browser API for voice narration.
*   **Fetch API**: For asynchronous communication with the backend.

### Assets & Physics
*   **SVG Assets**: Scalable Vector Graphics for common objects (Earth, Person, etc.).
*   **Physics Engine**: Custom JavaScript implementations of gravity, orbits, pendulums, and springs.

---

## 🏗️ System Architecture

The project follows a decoupled client-server architecture:

### 1. The AI Workflow (LangGraph)
The backend does not just "ask logic" once. It uses a **5-Node State Graph** to progressively build the visualization:

1.  **Node 1: ANALYZE** 🧠
    *   Input: User prompt (e.g., "Explain gravity").
    *   Action: Deconstructs the concept into visualizable elements, determines scenes, and writes the narration script.
    *   Output: `analysis` JSON (title, elements, scenes, narration).

2.  **Node 2: OBJECTS** 🎨
    *   Input: Analysis data.
    *   Action: Decides which visual objects are needed.
    *   Logic: Checks `ASSET_LIBRARY` for matches (e.g., use `earth.svg` if "Earth" is mentioned) or defines custom shapes (circles, lines).
    *   Output: `objects` JSON array.

3.  **Node 3: ANIMATIONS** 🎬
    *   Input: Objects and analysis.
    *   Action: Choreographs movements.
    *   Logic: Applies physics presets (gravity, orbit) or basic transforms (move, fade). Ensures sequencing (Scene 1 -> Scene 2).
    *   Output: `animations` JSON array.

4.  **Node 4: STAGES** 📑
    *   Action: Defines timeline markers for the progress bar (Introduction, Process, Conclusion).
    *   Output: `stages` JSON.

5.  **Node 5: COMPILE** 📦
    *   Action: Aggregates all data, filters valid animations, and formats the final response.

### 2. The Frontend Renderer (PixiJS)
The frontend receives a single JSON payload and brings it to life:

*   **Asset Loading**: Dynamically loads SVGs based on the `type: "asset"` field.
*   **Scene Management**: Handles object creation, positioning, and layering.
*   **Animation Loop**:
    *   Runs at 60 FPS.
    *   Interpolates values (position, alpha, scale, rotation).
    *   Calculates physics (projectile motion, orbital mechanics) in real-time.
*   **Narration Sync**: Speaks the generated script using the browser's synthesis text-to-speech.

---

## 📂 Project Structure

```
tesseract/
├── server.py                  # MAIN BACKEND (FastAPI + LangGraph)
├── requirements.txt           # Python dependencies
├── .env                       # API keys (Groq)
├── frontend/
│   ├── index.html             # MAIN FRONTEND (PixiJS App)
│   ├── js/
│   │   └── asset-library.js   # Physics logic & Asset definitions
│   └── assets/
│       └── svg/               # Vector graphics (earth, sun, person...)
└── README.md                  # Quickstart guide
```

*(Note: Reduced from the original cluttered structure to these essential files)*

---

## 💡 Key Features Implemented

### 1. Hybrid Asset System
We moved away from pure AI-drawing (which looked like stick figures) to a hybrid approach:
*   **Smart Matching**: The system detects keywords like "earth" and automatically swaps a blue circle for a high-quality `earth.svg`.
*   **Fallback**: For unique concepts (e.g., "magnetic field lines"), it falls back to drawing basic shapes.

### 2. Physics-Based Motion
Instead of asking AI to calculate frame-by-frame coordinates (which LLMs are bad at), we ask for *intent*:
*   AI Output: `{"type": "physics", "motion": "gravity", "params": {"gravity": 9.8}}`
*   Frontend: Calculates $y = y_0 + v_0t + \frac{1}{2}gt^2$ every frame.
*   Result: Perfectly smooth, mathematically correct acceleration.

### 3. Voice Narration
*   Integrated Web Speech API.
*   Narration is generated by the AI to match the visual sequencing.
*   Toggleable via UI.

---

## 🔧 How to Run

1.  **Prerequisites**: Python 3.10+, Valid Groq API Key.
2.  **Install**:
    ```bash
    pip install -r requirements.txt
    ```
3.  **Run**:
    ```bash
    python server.py
    ```
4.  **Access**: Open `http://localhost:8000` in your browser.

---

## 📝 Postmortem & Lessons Learned

### What Worked Well
*   **LangGraph**: Breaking the task into granular nodes (Analyze -> Objects -> Animation) significantly improved consistency compared to a "one-shot" prompt.
*   **PixiJS**: Moving from Konva/Canvas API to PixiJS offered better performance and sprite management.
*   **Hybrid Assets**: This was the biggest visual upgrade. Using SVGs for common objects drastically improved the "professionalism" of the output without retaining a designer.

### Challenges Overcome
*   **Animation Overlap**: Initially, all animations played at once. We solved this by implementing explicitly timed "Scenes" in the AI prompt instructions.
*   **Token Limits**: Describing complex objects (like a person) used too many tokens. The asset system reduced prompt tokens by ~90% for common items.
*   **Rendering Bugs**: "List is not defined" errors and missing animations were caused by strict filtering logic in the backend. We relaxed the filters to ensure robustness.

### Future Improvements
1.  **Semantic Caching**: Store previous generation results (embeddings) to avoid re-generating common queries like "gravity".
2.  **Streaming**: Stream the JSON delta to the frontend to reduce "time-to-first-pixel".
3.  **Interactive Elements**: Allow users to drag/drop the generated objects to see physics reactions.

---
*Documentation generated on January 7, 2026, for Tesseract V6.*
