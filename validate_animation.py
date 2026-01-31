"""
Animation Quality Validation System
Scores animations from 0-10 based on technical and educational quality
"""

import json
import sys
import io
from pathlib import Path
from typing import Dict, List, Tuple

# Set UTF-8 encoding for console output
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

class AnimationValidator:
    def __init__(self):
        self.canvas_width = 800
        self.canvas_height = 400
        self.safe_margin = 50  # Objects should be at least 50px from edges
        
    def validate_animation(self, animation_data: Dict) -> Tuple[float, List[str]]:
        """
        Validates an animation and returns a score (0-10) and feedback list.
        """
        issues = []
        score = 10.0  # Start with perfect score, deduct for problems
        
        # Check 1: Coordinate bounds (Critical - 3 points)
        coord_issues = self._check_coordinates(animation_data.get('objects', []))
        if coord_issues:
            score -= min(3, len(coord_issues) * 0.5)
            issues.extend(coord_issues)
        
        # Check 2: Animation timing (Critical - 3 points)
        timing_issues = self._check_timing(animation_data.get('animations', []))
        if timing_issues:
            score -= min(3, len(timing_issues) * 0.5)
            issues.extend(timing_issues)
        
        # Check 3: Object variety (Important - 2 points)
        variety_score = self._check_variety(animation_data.get('objects', []))
        if variety_score < 1:
            score -= 2 * (1 - variety_score)
            issues.append(f"⚠️ Limited object variety (score: {variety_score:.1f}/1.0)")
        
        # Check 4: Animation variety (Important - 1 point)
        anim_variety = self._check_animation_variety(animation_data.get('animations', []))
        if anim_variety < 0.5:
            score -= 1
            issues.append(f"⚠️ Limited animation types (only {anim_variety*100:.0f}% variety)")
        
        # Check 5: Smooth sequencing (Important - 1 point)
        if not self._check_smooth_sequence(animation_data.get('animations', [])):
            score -= 1
            issues.append("⚠️ Animations have large gaps (no smooth flow)")
        
        return max(0, score), issues
    
    def _check_coordinates(self, objects: List[Dict]) -> List[str]:
        """Check if all objects are within canvas bounds"""
        issues = []
        
        for obj in objects:
            obj_id = obj.get('id', 'unknown')
            x = obj.get('x', 0)
            y = obj.get('y', 0)
            
            # Check if completely out of bounds
            if x < 0 or x > self.canvas_width or y < 0 or y > self.canvas_height:
                issues.append(f"❌ CRITICAL: Object '{obj_id}' is out of bounds (x:{x}, y:{y})")
                continue
            
            # Check if too close to edges (recommended safe zone)
            if x < self.safe_margin or x > (self.canvas_width - self.safe_margin):
                issues.append(f"⚠️ Object '{obj_id}' too close to horizontal edge (x:{x})")
            if y < self.safe_margin or y > (self.canvas_height - self.safe_margin):
                issues.append(f"⚠️ Object '{obj_id}' too close to vertical edge (y:{y})")
            
            # Check width/height if present
            width = obj.get('width', 0)
            height = obj.get('height', 0)
            if width > 0 and (x + width/2) > self.canvas_width:
                issues.append(f"⚠️ Object '{obj_id}' extends beyond right edge")
            if height > 0 and (y + height/2) > self.canvas_height:
                issues.append(f"⚠️ Object '{obj_id}' extends beyond bottom edge")
        
        return issues
    
    def _check_timing(self, animations: List[Dict]) -> List[str]:
        """Check animation timing for gaps and overlaps"""
        issues = []
        
        if not animations:
            issues.append("❌ CRITICAL: No animations defined")
            return issues
        
        # Check for fade_in at start
        fade_in_count = sum(1 for anim in animations if anim.get('type') == 'fade_in')
        if fade_in_count == 0:
            issues.append("⚠️ No fade_in animations (objects appear instantly)")
        
        # Check duration
        max_end_time = max((anim.get('start', 0) + anim.get('duration', 0) for anim in animations), default=0)
        if max_end_time < 10:
            issues.append(f"⚠️ Animation too short ({max_end_time}s < 10s minimum)")
        elif max_end_time > 60:
            issues.append(f"⚠️ Animation too long ({max_end_time}s > 60s recommended)")
        
        # Check for large timing gaps
        timeline = []
        for anim in animations:
            start = anim.get('start', 0)
            end = start + anim.get('duration', 0)
            timeline.append((start, end, anim.get('target', 'unknown')))
        
        timeline.sort()
        for i in range(len(timeline) - 1):
            current_end = timeline[i][1]
            next_start = timeline[i+1][0]
            gap = next_start - current_end
            if gap > 3:
                issues.append(f"⚠️ Large timing gap ({gap:.1f}s) between animations")
        
        # Check for animations with zero duration
        zero_duration = [anim.get('target', 'unknown') for anim in animations if anim.get('duration', 0) == 0]
        if zero_duration:
            issues.append(f"⚠️ Animations with zero duration: {', '.join(zero_duration[:3])}")
        
        return issues
    
    def _check_variety(self, objects: List[Dict]) -> float:
        """Score object type variety (0.0 to 1.0)"""
        if not objects:
            return 0.0
        
        types = set(obj.get('type', 'unknown') for obj in objects)
        
        # Score based on number of different types
        # 1 type = 0.2, 2 types = 0.4, 3 types = 0.6, 4+ types = 1.0
        if len(types) >= 4:
            return 1.0
        elif len(types) == 3:
            return 0.6
        elif len(types) == 2:
            return 0.4
        else:
            return 0.2
    
    def _check_animation_variety(self, animations: List[Dict]) -> float:
        """Check variety of animation types"""
        if not animations:
            return 0.0
        
        types = set(anim.get('type', 'unknown') for anim in animations)
        
        # Expected types: fade_in, move, rotate, scale, glow, follow, physics
        expected_types = 7
        variety_score = min(1.0, len(types) / expected_types)
        
        return variety_score
    
    def _check_smooth_sequence(self, animations: List[Dict]) -> bool:
        """Check if animations flow smoothly (overlapping/staggered starts)"""
        if len(animations) < 2:
            return True
        
        # Count overlapping animations
        overlaps = 0
        for i, anim1 in enumerate(animations):
            start1 = anim1.get('start', 0)
            end1 = start1 + anim1.get('duration', 0)
            
            for anim2 in animations[i+1:]:
                start2 = anim2.get('start', 0)
                if start2 < end1:  # Overlapping
                    overlaps += 1
        
        # Good animations should have at least 30% overlaps
        total_pairs = len(animations) - 1
        overlap_ratio = overlaps / total_pairs if total_pairs > 0 else 0
        
        return overlap_ratio >= 0.3

def validate_file(filepath: str):
    """Validate a single animation file or dataset"""
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        validator = AnimationValidator()
        
        # Check if it's a dataset file with metadata
        if 'examples' in data:
            data = data['examples']  # Extract examples from wrapped format
        
        # Check if it's a dataset file or single animation
        if isinstance(data, list):
            # Dataset file - validate each animation
            print(f"\n{'='*80}")
            print(f"Validating dataset: {filepath}")
            print(f"{'='*80}\n")
            
            scores = []
            for i, animation in enumerate(data):
                score, issues = validator.validate_animation(animation)
                scores.append(score)
                
                title = animation.get('analysis', {}).get('title', f'Animation {i+1}')
                print(f"\n[{i+1}/{len(data)}] {title}")
                print(f"Score: {score:.1f}/10.0")
                
                if issues:
                    print("Issues:")
                    for issue in issues[:5]:  # Show top 5 issues
                        print(f"  {issue}")
                    if len(issues) > 5:
                        print(f"  ... and {len(issues)-5} more issues")
                else:
                    print("  ✅ No issues found - excellent quality!")
                
                # Rating
                if score >= 8:
                    print("  🌟 Rating: EXCELLENT - Use in training dataset")
                elif score >= 6:
                    print("  ✓ Rating: GOOD - Minor improvements needed")
                elif score >= 4:
                    print("  ⚠️ Rating: FAIR - Significant issues to fix")
                else:
                    print("  ❌ Rating: POOR - Needs complete rework")
            
            # Summary
            avg_score = sum(scores) / len(scores) if scores else 0
            excellent = sum(1 for s in scores if s >= 8)
            good = sum(1 for s in scores if 6 <= s < 8)
            fair = sum(1 for s in scores if 4 <= s < 6)
            poor = sum(1 for s in scores if s < 4)
            
            print(f"\n{'='*80}")
            print(f"DATASET SUMMARY")
            print(f"{'='*80}")
            print(f"Average Score: {avg_score:.1f}/10.0")
            print(f"Excellent (8-10): {excellent}/{len(scores)} ({excellent/len(scores)*100:.0f}%)")
            print(f"Good (6-8):      {good}/{len(scores)} ({good/len(scores)*100:.0f}%)")
            print(f"Fair (4-6):      {fair}/{len(scores)} ({fair/len(scores)*100:.0f}%)")
            print(f"Poor (0-4):      {poor}/{len(scores)} ({poor/len(scores)*100:.0f}%)")
            
            if avg_score >= 7:
                print("\n✅ DATASET QUALITY: EXCELLENT - Ready for training")
            elif avg_score >= 5:
                print("\n⚠️ DATASET QUALITY: GOOD - Consider improving low-scoring animations")
            else:
                print("\n❌ DATASET QUALITY: POOR - Major rework needed")
        
        elif 'analysis' in data:
            # Single animation
            print(f"\nValidating animation: {filepath}")
            score, issues = validator.validate_animation(data)
            
            title = data.get('analysis', {}).get('title', 'Unknown')
            print(f"\nTitle: {title}")
            print(f"Score: {score:.1f}/10.0")
            
            if issues:
                print("\nIssues:")
                for issue in issues:
                    print(f"  {issue}")
            else:
                print("\n✅ No issues found - excellent quality!")
            
            if score >= 8:
                print("\n🌟 EXCELLENT - Use in training dataset")
            elif score >= 6:
                print("\n✓ GOOD - Minor improvements needed")
            elif score >= 4:
                print("\n⚠️ FAIR - Significant issues to fix")
            else:
                print("\n❌ POOR - Needs complete rework")
        
        elif 'gold_standard_examples' in data:
            # Gold standard file
            print(f"\n{'='*80}")
            print(f"Validating gold standard animations: {filepath}")
            print(f"{'='*80}\n")
            
            examples = data['gold_standard_examples']
            for i, animation in enumerate(examples):
                score, issues = validator.validate_animation(animation)
                
                title = animation.get('analysis', {}).get('title', f'Animation {i+1}')
                print(f"\n[{i+1}/{len(examples)}] {title}")
                print(f"Score: {score:.1f}/10.0")
                
                if issues:
                    print("Issues:")
                    for issue in issues:
                        print(f"  {issue}")
                else:
                    print("  ✅ Perfect quality!")
        
        else:
            print("❌ Unknown file format")
            return
        
    except FileNotFoundError:
        print(f"❌ File not found: {filepath}")
    except json.JSONDecodeError as e:
        print(f"❌ Invalid JSON: {e}")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python validate_animation.py <filepath>")
        print("\nExample:")
        print("  python validate_animation.py TRAINING_DATASET.json")
        print("  python validate_animation.py GOLD_STANDARD_ANIMATIONS.json")
        sys.exit(1)
    
    filepath = sys.argv[1]
    validate_file(filepath)
