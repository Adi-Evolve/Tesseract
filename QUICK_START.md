# 🚀 Quick Start Guide - Tesseract v6.0 Enhanced

## What's New? 🎉

### 1. 🎮 Gamified Homepage
Beautiful landing page with modern design, animations, and project introduction

### 2. 💬 Reinforcement Learning Feedback
Collect user feedback to improve AI model quality
- Star ratings (1-5)
- Text comments
- Automatic data collection for training

### 3. 📚 Related Topics Section
Quick-access buttons for popular educational topics in the sidebar

---

## Getting Started

### Step 1: Start the Server
```bash
python server.py
```

The server will start at `http://localhost:8000`

### Step 2: Visit the Homepage
Open your browser and go to:
```
http://localhost:8000
```

You'll see:
- Animated starfield background
- Project introduction
- Feature showcase
- Tech stack information

### Step 3: Launch the Studio
Click the **"🚀 Launch Studio"** button on the homepage

Or go directly to:
```
http://localhost:8000/app
```

### Step 4: Try Related Topics
In the left sidebar, click any topic button:
- 🌍 Gravity & Motion
- 🌿 Photosynthesis
- ⚛️ Newton's Laws
- 💧 Water Cycle
- 🧬 DNA Replication

The topic will automatically fill the input field!

### Step 5: Generate a Visualization
1. Click **"✨ Generate Visualization"**
2. Wait for AI to create the animation
3. Watch the animated explanation
4. Use controls: Play/Pause, Reset, Speed

### Step 6: Give Feedback
After watching an animation:

**Option A: Automatic Prompt**
- Wait 2 seconds after animation ends
- Modal will appear automatically

**Option B: Manual**
- Click the floating **💬** button (bottom-right corner)

Then:
1. Rate with stars (1-5)
2. Add optional comment
3. Click "Submit Feedback"

---

## Features Walkthrough

### Homepage Features
- **Hero Section**: Engaging intro with call-to-action
- **Features Grid**: 6 interactive cards explaining capabilities
- **Stats Section**: Project statistics
- **About Section**: Detailed project information
- **Smooth Animations**: Elements fade in as you scroll

### Application Features
- **Visual Styles**: Smooth, Pixelated, or Minimal
- **Voice Narration**: Toggle audio explanations (🔊 button)
- **Interactive Mode**: Click and drag objects (🖱️ button)
- **Timeline Control**: Scrub through animation stages
- **Keyboard Shortcuts**:
  - `Space`: Play/Pause
  - `R`: Reset
  - `←/→`: Previous/Next frame
  - `1-5`: Speed control

### Feedback System Features
- **Smart Timing**: Auto-prompt after animation completes
- **Persistent Button**: Always accessible via floating button
- **Data Collection**: Saves to JSON for model training
- **Statistics API**: Track feedback metrics

---

## Understanding the Data

### Viewing Feedback
```bash
# View all feedback
cat feedback_data/user_feedback.json

# View training format
cat feedback_data/training_feedback.jsonl
```

### Analyzing Feedback
```bash
python analyze_feedback.py
```

This will show:
- Overall statistics (average rating, distribution)
- Category performance
- Top-rated prompts
- Comments summary
- Quality insights
- Recommendations

### Using Feedback for Training

#### Filter High-Quality Examples
```python
import json

with open('feedback_data/training_feedback.jsonl', 'r') as f:
    good_examples = [
        json.loads(line) 
        for line in f 
        if json.loads(line)['rating'] >= 4
    ]

print(f"Found {len(good_examples)} high-quality examples")
```

#### Get Statistics via API
```bash
curl http://localhost:8000/api/feedback/stats
```

Returns:
```json
{
  "total_feedback": 42,
  "average_rating": 4.3,
  "rating_distribution": {
    "1": 1, "2": 2, "3": 5, "4": 14, "5": 20
  }
}
```

---

## Customization

### Add New Related Topics
Edit `frontend/index.html`, find the "Related Topics Section":

```html
<button class="related-topic-btn" data-topic="Your Topic Here">
    🎯 Your Topic Here
</button>
```

### Change Homepage Colors
Edit `frontend/homepage.html`, modify CSS variables:

```css
:root {
    --accent-blue: #00d4ff;
    --accent-purple: #a855f7;
    --accent-green: #00ff88;
}
```

### Modify Feedback Questions
Edit `frontend/index.html`, find the feedback modal:

```html
<div class="feedback-header">💡 Your Custom Question?</div>
```

---

## Troubleshooting

### Issue: Homepage not loading
**Solution**: Make sure you're using the updated `server.py`
```bash
# Check if server is updated
grep "homepage.html" server.py
```

### Issue: Feedback not saving
**Solution**: Check if feedback_data directory exists
```bash
# Create directory if missing
mkdir feedback_data
```

### Issue: Related topics not working
**Solution**: Clear browser cache and reload
```bash
# Hard reload in browser
Ctrl + Shift + R (Windows/Linux)
Cmd + Shift + R (Mac)
```

---

## Next Steps

### 1. Collect Feedback
Use the app normally and encourage users to provide feedback

### 2. Analyze Data
Run the analysis script regularly:
```bash
python analyze_feedback.py
```

### 3. Identify Patterns
Look for:
- Which topics get highest ratings
- Common issues in low-rated feedback
- Categories needing improvement

### 4. Improve Prompts
Use insights to refine:
- AI generation prompts
- Animation parameters
- Visual styles

### 5. Iterate
- Make improvements based on feedback
- Test changes
- Collect more feedback
- Repeat!

---

## File Structure Overview

```
tesseract/
├── 🆕 frontend/homepage.html          # New homepage
├── 📝 frontend/index.html             # Updated with feedback & topics
├── 🐍 server.py                       # Updated with feedback API
├── 🆕 feedback_data/                  # New feedback directory
│   ├── README.md                      # Feedback system docs
│   ├── user_feedback.json             # All feedback (auto-created)
│   └── training_feedback.jsonl        # Training format (auto-created)
├── 🆕 analyze_feedback.py             # Feedback analysis script
├── 🆕 NEW_FEATURES_GUIDE.md          # Comprehensive feature docs
└── 🆕 QUICK_START.md                 # This file
```

---

## Tips for Best Results

### For Users
1. Try different topics to explore capabilities
2. Use related topics for quick access
3. Provide detailed feedback for better improvements
4. Experiment with visual styles and speeds

### For Developers
1. Monitor feedback regularly
2. Look for patterns in ratings
3. Use high-rated examples for fine-tuning
4. A/B test prompt improvements
5. Export feedback data periodically

---

## Support & Documentation

- **Full Features Guide**: `NEW_FEATURES_GUIDE.md`
- **Feedback System**: `feedback_data/README.md`
- **Main README**: `README.md`
- **API Documentation**: Check server.py docstrings

---

## Success Metrics

Track these over time:
- ✅ Average rating trending up
- ✅ Comment rate > 20%
- ✅ High-quality rate (4-5 stars) > 60%
- ✅ Category ratings balanced
- ✅ Low-quality rate (1-2 stars) < 15%

---

## Have Fun! 🎉

Tesseract is designed to make learning visual and engaging. The feedback system helps it get better with every use!

**Remember**: Every piece of feedback makes the AI smarter! 🧠✨

---

Made with ❤️ for better education through AI
