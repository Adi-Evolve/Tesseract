# Tesseract - New Features Guide

## 🎮 Gamified Homepage

### Location
Access at: `http://localhost:8000/` or `http://localhost:8000/frontend/homepage.html`

### Features
1. **Modern Design**
   - Space Grotesk font for clean, professional look
   - Animated starfield background
   - Gradient color scheme (Blue → Purple → Green)
   - Smooth scroll animations with Intersection Observer

2. **Sections**
   - **Hero Section**: Eye-catching intro with CTA buttons
   - **Features Grid**: 6 interactive feature cards with hover effects
   - **Stats Section**: Project statistics with animated counters
   - **About Section**: Detailed project information
   - **Tech Stack Badges**: Visual representation of technologies used

3. **Interactive Elements**
   - Pulsing logo animation
   - Hover effects on navigation links
   - Card lift animations on hover
   - Smooth scroll navigation
   - Responsive design for all screen sizes

### Navigation
- Click "🚀 Launch Studio" to start using the app
- Click "📖 Learn More" to scroll to About section
- Click Tesseract logo in app to return to homepage

---

## 💬 Reinforcement Learning Feedback System

### Purpose
Collect user feedback to improve AI model quality through reinforcement learning and human feedback (RLHF).

### User Interface

#### 1. Floating Feedback Button
- **Location**: Bottom-right corner (fixed position)
- **Appearance**: Gradient circle with 💬 emoji
- **Functionality**: Click to open feedback modal anytime

#### 2. Auto-Prompt
- Automatically appears 2 seconds after animation completes
- Only shows once per animation
- Non-intrusive user experience

#### 3. Feedback Modal
Contains:
- **Star Rating**: 1-5 stars (required)
- **Text Comment**: Optional detailed feedback
- **Submit/Cancel buttons**: Clear action buttons

### Backend Implementation

#### API Endpoints

**1. Submit Feedback**
```
POST /api/feedback
```
Request body:
```json
{
  "rating": 5,
  "comment": "Great visualization!",
  "prompt": "Photosynthesis",
  "timestamp": "2026-01-31T12:00:00Z",
  "animation_data": {
    "title": "Photosynthesis Process",
    "category": "biology",
    "num_objects": 12,
    "num_stages": 4
  }
}
```

**2. Get Feedback Statistics**
```
GET /api/feedback/stats
```
Returns:
```json
{
  "total_feedback": 150,
  "average_rating": 4.3,
  "rating_distribution": {
    "1": 2,
    "2": 5,
    "3": 18,
    "4": 45,
    "5": 80
  }
}
```

### Data Storage

#### File 1: `feedback_data/user_feedback.json`
Complete feedback with all metadata
```json
[
  {
    "rating": 5,
    "comment": "Excellent explanation of the concept",
    "prompt": "Newton's Laws",
    "timestamp": "2026-01-31T10:30:00Z",
    "animation_data": { ... }
  }
]
```

#### File 2: `feedback_data/training_feedback.jsonl`
Training-ready format (JSON Lines)
```json
{"prompt": "Newton's Laws", "rating": 5, "quality_score": 1.0, "comment": "...", "timestamp": "..."}
{"prompt": "Gravity", "rating": 4, "quality_score": 0.8, "comment": "...", "timestamp": "..."}
```

### Using Feedback for Training

#### 1. Filter High-Quality Examples
```python
import json

# Load high-rated animations (4-5 stars)
good_examples = []
with open('feedback_data/training_feedback.jsonl', 'r') as f:
    for line in f:
        entry = json.loads(line)
        if entry['rating'] >= 4:
            good_examples.append(entry)
```

#### 2. Create Training Dataset
```python
# Prepare for fine-tuning
training_data = []
for example in good_examples:
    training_data.append({
        "input": example['prompt'],
        "quality_label": "high" if example['rating'] >= 4 else "low",
        "score": example['quality_score']
    })
```

#### 3. Analyze Patterns
```python
from collections import defaultdict
import statistics

# Find which categories perform best
category_ratings = defaultdict(list)

with open('feedback_data/user_feedback.json', 'r') as f:
    feedback = json.load(f)
    
for entry in feedback:
    if entry['animation_data']:
        cat = entry['animation_data']['category']
        category_ratings[cat].append(entry['rating'])

for category, ratings in category_ratings.items():
    avg = statistics.mean(ratings)
    print(f"{category}: {avg:.2f} ⭐")
```

---

## 📚 Related Topics Section

### Location
Left sidebar, below "✨ Generate Visualization" button

### Features
- **Pre-configured Topics**: 5 curated educational topics
- **One-Click Input**: Clicking a topic fills the input field
- **Visual Feedback**: Hover effects and click animations
- **Easy Customization**: Add more topics in HTML

### Current Topics
1. 🌍 Gravity & Motion
2. 🌿 Photosynthesis
3. ⚛️ Newton's Laws
4. 💧 Water Cycle
5. 🧬 DNA Replication

### Customization

#### Add New Topics
Edit `frontend/index.html`:
```html
<div id="relatedTopics">
    <button class="related-topic-btn" data-topic="Your Topic">
        🎯 Your Topic
    </button>
</div>
```

#### Change Topics Dynamically
```javascript
// Add topic from JavaScript
const container = document.getElementById('relatedTopics');
const newTopic = document.createElement('button');
newTopic.className = 'related-topic-btn';
newTopic.setAttribute('data-topic', 'Quantum Mechanics');
newTopic.innerHTML = '⚛️ Quantum Mechanics';
container.appendChild(newTopic);

// Add event listener
newTopic.addEventListener('click', () => {
    document.getElementById('promptInput').value = 'Quantum Mechanics';
});
```

---

## 🎨 Design Theme

### Color Palette
- **Primary Blue**: `#00d4ff` - Interactive elements
- **Accent Purple**: `#a855f7` - Secondary highlights
- **Accent Green**: `#00ff88` - Success states
- **Background Dark**: `#0a0a14` - Main background
- **Card Background**: `#141420` - Panel backgrounds

### Typography
- **Primary Font**: Space Grotesk (Clean, modern, geometric)
- **Monospace Font**: JetBrains Mono (Code and technical elements)

### Animation Principles
1. **Subtle entrance**: Elements fade in with slight upward motion
2. **Smooth transitions**: All states change with easing curves
3. **Hover feedback**: Cards lift, colors intensify
4. **Performance**: GPU-accelerated transforms and opacity

---

## 🚀 Quick Start

### 1. View Homepage
```bash
python server.py
# Visit http://localhost:8000
```

### 2. Launch Application
- Click "🚀 Launch Studio" on homepage
- Or visit http://localhost:8000/app directly

### 3. Generate Visualization
- Enter a topic or click a related topic
- Click "✨ Generate Visualization"
- Watch the animation

### 4. Provide Feedback
- Click floating 💬 button (bottom-right)
- Rate the animation (1-5 stars)
- Add optional comment
- Submit

### 5. View Feedback Data
```bash
# View raw feedback
cat feedback_data/user_feedback.json

# View training format
cat feedback_data/training_feedback.jsonl

# Get stats via API
curl http://localhost:8000/api/feedback/stats
```

---

## 📊 Monitoring & Analytics

### Check Feedback Stats
```python
import requests

response = requests.get('http://localhost:8000/api/feedback/stats')
stats = response.json()

print(f"Total Feedback: {stats['total_feedback']}")
print(f"Average Rating: {stats['average_rating']} ⭐")
print(f"Distribution: {stats['rating_distribution']}")
```

### Export for Analysis
```python
import json
import pandas as pd

# Load feedback
with open('feedback_data/user_feedback.json', 'r') as f:
    feedback = json.load(f)

# Convert to DataFrame
df = pd.DataFrame(feedback)

# Analyze
print(df['rating'].describe())
print(df.groupby('rating').size())
```

---

## 🔮 Future Enhancements

### 1. A/B Testing
- Test different animation styles
- Compare generation strategies
- Measure user preferences

### 2. Active Learning
- Identify low-performing topics
- Request feedback for specific cases
- Prioritize improvements

### 3. Sentiment Analysis
- Extract insights from text comments
- Identify common issues
- Track improvement over time

### 4. Reward Modeling
- Train reward models for RLHF
- Predict animation quality
- Optimize generation parameters

### 5. Personalization
- Remember user preferences
- Suggest related topics based on history
- Adaptive difficulty levels

---

## 🛠️ Technical Details

### Frontend Stack
- Pure HTML/CSS/JavaScript (no framework dependencies)
- PixiJS for graphics rendering
- Speech Synthesis API for narration
- Fetch API for backend communication

### Backend Stack
- FastAPI for API endpoints
- JSON file storage (scalable to database)
- LangGraph for AI workflow
- Groq/LLaMA for generation

### File Structure
```
tesseract/
├── frontend/
│   ├── homepage.html          # New gamified homepage
│   ├── index.html             # Main application (updated)
│   ├── css/
│   └── js/
├── feedback_data/             # New feedback directory
│   ├── README.md              # Feedback system docs
│   ├── user_feedback.json     # Complete feedback
│   └── training_feedback.jsonl # Training format
├── server.py                  # Updated with feedback endpoints
└── README.md
```

### New Routes
```
GET  /                    → Homepage
GET  /app                 → Main application
POST /api/generate        → Generate visualization
POST /api/feedback        → Submit feedback (NEW)
GET  /api/feedback/stats  → Get statistics (NEW)
```

---

## 📝 Notes

1. **Feedback Storage**: Currently uses JSON files. For production, consider PostgreSQL or MongoDB.

2. **Privacy**: No PII collected. All feedback is anonymous.

3. **Scalability**: The JSONL format allows efficient appending without loading entire file.

4. **Backup**: Regularly backup `feedback_data/` directory.

5. **Analysis**: Use the data to identify patterns and improve prompt engineering.

---

Made with ❤️ for better AI-powered education
