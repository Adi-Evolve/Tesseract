"""
Feedback Analysis Script
Analyzes user feedback data for insights and model improvement
"""

import json
import os
from collections import defaultdict
from datetime import datetime
import statistics

def load_feedback():
    """Load feedback data from JSON file"""
    feedback_file = "feedback_data/user_feedback.json"
    
    if not os.path.exists(feedback_file):
        print("❌ No feedback data found.")
        return []
    
    with open(feedback_file, 'r', encoding='utf-8') as f:
        return json.load(f)

def analyze_feedback(feedback_list):
    """Analyze feedback data and generate insights"""
    
    if not feedback_list:
        print("📊 No feedback to analyze.")
        return
    
    print("\n" + "="*60)
    print("📊 TESSERACT FEEDBACK ANALYSIS REPORT")
    print("="*60 + "\n")
    
    # Basic Statistics
    total = len(feedback_list)
    ratings = [f['rating'] for f in feedback_list]
    
    print(f"📈 OVERALL STATISTICS")
    print(f"   Total Feedback Entries: {total}")
    print(f"   Average Rating: {statistics.mean(ratings):.2f} ⭐")
    print(f"   Median Rating: {statistics.median(ratings):.1f} ⭐")
    print(f"   Std Deviation: {statistics.stdev(ratings) if len(ratings) > 1 else 0:.2f}")
    print()
    
    # Rating Distribution
    print(f"📊 RATING DISTRIBUTION")
    for i in range(5, 0, -1):
        count = ratings.count(i)
        percentage = (count / total) * 100
        bar = "█" * int(percentage / 2)
        print(f"   {i} ⭐ [{count:3d}] {bar} {percentage:.1f}%")
    print()
    
    # Category Analysis
    category_data = defaultdict(list)
    for entry in feedback_list:
        if entry.get('animation_data') and entry['animation_data'].get('category'):
            category_data[entry['animation_data']['category']].append(entry['rating'])
    
    if category_data:
        print(f"🎯 CATEGORY PERFORMANCE")
        sorted_categories = sorted(category_data.items(), 
                                  key=lambda x: statistics.mean(x[1]), 
                                  reverse=True)
        
        for category, cat_ratings in sorted_categories:
            avg = statistics.mean(cat_ratings)
            count = len(cat_ratings)
            print(f"   {category:15s} {avg:.2f} ⭐  ({count} ratings)")
        print()
    
    # Top Prompts
    prompt_ratings = defaultdict(list)
    for entry in feedback_list:
        if entry.get('prompt'):
            prompt_ratings[entry['prompt']].append(entry['rating'])
    
    if prompt_ratings:
        print(f"🏆 TOP RATED PROMPTS")
        sorted_prompts = sorted(prompt_ratings.items(), 
                              key=lambda x: (statistics.mean(x[1]), len(x[1])), 
                              reverse=True)[:5]
        
        for prompt, prompt_rating_list in sorted_prompts:
            avg = statistics.mean(prompt_rating_list)
            count = len(prompt_rating_list)
            print(f"   {prompt[:30]:30s} {avg:.2f} ⭐  ({count} times)")
        print()
    
    # Comments Analysis
    comments = [f['comment'] for f in feedback_list if f.get('comment') and f['comment'].strip()]
    
    print(f"💬 COMMENTS ANALYSIS")
    print(f"   Total Comments: {len(comments)}")
    print(f"   Comment Rate: {(len(comments)/total)*100:.1f}%")
    
    if comments:
        print(f"\n   Recent Comments:")
        for comment in comments[-5:]:
            print(f"   • \"{comment[:60]}{'...' if len(comment) > 60 else ''}\"")
    print()
    
    # Quality Analysis
    high_quality = [f for f in feedback_list if f['rating'] >= 4]
    low_quality = [f for f in feedback_list if f['rating'] <= 2]
    
    print(f"✅ QUALITY INSIGHTS")
    print(f"   High Quality (4-5★): {len(high_quality)} ({(len(high_quality)/total)*100:.1f}%)")
    print(f"   Low Quality (1-2★): {len(low_quality)} ({(len(low_quality)/total)*100:.1f}%)")
    print()
    
    # Recommendations
    print(f"💡 RECOMMENDATIONS")
    
    if statistics.mean(ratings) < 3.5:
        print("   ⚠️  Overall rating is below 3.5 - consider reviewing generation quality")
    else:
        print("   ✓  Overall rating is healthy!")
    
    if len(low_quality) > len(high_quality) * 0.3:
        print("   ⚠️  High proportion of low ratings - investigate common issues")
    
    if category_data:
        worst_category = min(category_data.items(), key=lambda x: statistics.mean(x[1]))
        print(f"   🎯 Focus improvement on: {worst_category[0]} (avg: {statistics.mean(worst_category[1]):.2f})")
    
    print()
    print("="*60)
    print()

def export_training_data(feedback_list, min_rating=4):
    """Export high-quality examples for training"""
    
    high_quality = [f for f in feedback_list if f['rating'] >= min_rating]
    
    output_file = "feedback_data/high_quality_examples.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(high_quality, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Exported {len(high_quality)} high-quality examples to {output_file}")

def main():
    feedback = load_feedback()
    
    if not feedback:
        print("No feedback data available yet.")
        print("Users need to submit feedback through the application.")
        return
    
    analyze_feedback(feedback)
    
    # Export high-quality examples
    export_training_data(feedback, min_rating=4)
    
    print("\n📁 Data Files:")
    print("   • feedback_data/user_feedback.json - All feedback")
    print("   • feedback_data/training_feedback.jsonl - Training format")
    print("   • feedback_data/high_quality_examples.json - High-rated examples")
    print()

if __name__ == "__main__":
    main()
