# Feedback System for Reinforcement Learning

This directory contains user feedback data collected from the Tesseract application. The feedback is used to improve the AI model through reinforcement learning.

## Files

### `user_feedback.json`
Complete feedback entries with all details:
- Rating (1-5 stars)
- User comments
- Original prompt
- Animation metadata
- Timestamp

### `training_feedback.jsonl`
Training-ready format (JSON Lines) for model fine-tuning:
- Normalized quality scores (0-1)
- Prompt-rating pairs
- Optimized for ML pipelines

## Data Structure

Each feedback entry contains:
```json
{
  "rating": 5,
  "comment": "Great visualization of the concept!",
  "prompt": "Photosynthesis",
  "timestamp": "2026-01-31T...",
  "animation_data": {
    "title": "Photosynthesis Process",
    "category": "biology",
    "num_objects": 12,
    "num_stages": 4
  }
}
```

## Usage for Model Training

### 1. Export Training Data
The `training_feedback.jsonl` file is ready for use with:
- OpenAI fine-tuning API
- HuggingFace datasets
- Custom training pipelines

### 2. Quality Filtering
Filter high-quality examples (rating >= 4) for positive reinforcement:
```python
import json

with open('training_feedback.jsonl', 'r') as f:
    high_quality = [json.loads(line) for line in f if json.loads(line)['rating'] >= 4]
```

### 3. Analyze Patterns
Identify what types of prompts get better ratings:
```python
import json
from collections import defaultdict

ratings_by_category = defaultdict(list)
with open('user_feedback.json', 'r') as f:
    data = json.load(f)
    for entry in data:
        if entry['animation_data']:
            category = entry['animation_data']['category']
            ratings_by_category[category].append(entry['rating'])
```

## Privacy & Ethics

- No personally identifiable information is collected
- All feedback is anonymous
- Data is used solely for improving educational content quality
- Users can opt out by not submitting feedback

## API Endpoints

### Submit Feedback
```
POST /api/feedback
```

### Get Statistics
```
GET /api/feedback/stats
```

Returns:
- Total feedback count
- Average rating
- Rating distribution (1-5 stars)

## Future Enhancements

1. **A/B Testing**: Compare different generation strategies
2. **Active Learning**: Prioritize prompts needing improvement
3. **Sentiment Analysis**: Extract insights from text comments
4. **Reward Modeling**: Train reward models for RLHF (Reinforcement Learning from Human Feedback)
