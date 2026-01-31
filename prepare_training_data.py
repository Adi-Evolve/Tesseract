#!/usr/bin/env python3
"""
Training Data Preparation Script
Converts TRAINING_DATASET.json into formats suitable for:
1. OpenAI Fine-tuning (JSONL format)
2. Hugging Face Transformers (instruction-response pairs)
3. Local LLM Training (Llama, Mistral formats)
"""

import json
from pathlib import Path
from typing import List, Dict, Any
from datetime import datetime

class TrainingDataPreparer:
    def __init__(self, dataset_path: str = "TRAINING_DATASET.json"):
        self.dataset_path = dataset_path
        self.dataset = self.load_dataset()
        self.output_dir = Path("training_outputs")
        self.output_dir.mkdir(exist_ok=True)
        
    def load_dataset(self) -> Dict[str, Any]:
        """Load the training dataset"""
        with open(self.dataset_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    
    def create_instruction(self, example: Dict[str, Any]) -> str:
        """Create instruction prompt from example"""
        analysis = example['analysis']
        
        instruction = f"""Create an educational animation for: {analysis['title']}

Category: {analysis['category']}
Description: {analysis['description']}
Duration: {analysis['duration']} seconds"""
        
        if analysis.get('formula'):
            instruction += f"\nFormula: {analysis['formula']}"
        
        if analysis.get('elements'):
            instruction += f"\nKey Elements: {', '.join(analysis['elements'])}"
            
        return instruction
    
    def create_completion(self, example: Dict[str, Any]) -> str:
        """Create completion response (full JSON structure)"""
        # Return the example structure as formatted JSON
        return json.dumps(example, indent=2, ensure_ascii=False)
    
    def prepare_openai_format(self) -> List[Dict[str, Any]]:
        """Prepare data for OpenAI fine-tuning"""
        training_data = []
        
        for example in self.dataset['examples']:
            training_data.append({
                "messages": [
                    {
                        "role": "system",
                        "content": "You are an expert educational animation designer. Given a topic, create a complete JSON specification for an animated visualization including objects, animations, stages, and narration."
                    },
                    {
                        "role": "user",
                        "content": self.create_instruction(example)
                    },
                    {
                        "role": "assistant",
                        "content": self.create_completion(example)
                    }
                ]
            })
        
        return training_data
    
    def prepare_huggingface_format(self) -> List[Dict[str, str]]:
        """Prepare data for Hugging Face format"""
        training_data = []
        
        for example in self.dataset['examples']:
            training_data.append({
                "instruction": self.create_instruction(example),
                "input": "",
                "output": self.create_completion(example)
            })
        
        return training_data
    
    def prepare_llama_format(self) -> List[Dict[str, str]]:
        """Prepare data for Llama/Alpaca format"""
        training_data = []
        
        for example in self.dataset['examples']:
            instruction = self.create_instruction(example)
            completion = self.create_completion(example)
            
            # Llama prompt template
            prompt = f"""Below is an instruction that describes a task. Write a response that appropriately completes the request.

### Instruction:
{instruction}

### Response:
{completion}"""
            
            training_data.append({
                "text": prompt
            })
        
        return training_data
    
    def create_prompt_completion_pairs(self) -> List[Dict[str, str]]:
        """Create simple prompt-completion pairs"""
        pairs = []
        
        for example in self.dataset['examples']:
            pairs.append({
                "prompt": self.create_instruction(example),
                "completion": self.create_completion(example),
                "metadata": {
                    "title": example['analysis']['title'],
                    "category": example['analysis']['category'],
                    "duration": example['analysis']['duration']
                }
            })
        
        return pairs
    
    def split_dataset(self, train_ratio: float = 0.8) -> tuple:
        """Split dataset into train/validation sets"""
        examples = self.dataset['examples']
        split_idx = int(len(examples) * train_ratio)
        
        train_examples = examples[:split_idx]
        val_examples = examples[split_idx:]
        
        return train_examples, val_examples
    
    def save_openai_format(self):
        """Save OpenAI fine-tuning format"""
        data = self.prepare_openai_format()
        output_path = self.output_dir / "openai_training_data.jsonl"
        
        with open(output_path, 'w', encoding='utf-8') as f:
            for item in data:
                f.write(json.dumps(item, ensure_ascii=False) + '\n')
        
        print(f"✅ OpenAI format saved: {output_path}")
        print(f"   📊 {len(data)} training examples")
        return output_path
    
    def save_huggingface_format(self):
        """Save Hugging Face format"""
        data = self.prepare_huggingface_format()
        output_path = self.output_dir / "huggingface_dataset.json"
        
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        
        print(f"✅ Hugging Face format saved: {output_path}")
        print(f"   📊 {len(data)} training examples")
        return output_path
    
    def save_llama_format(self):
        """Save Llama/Alpaca format"""
        data = self.prepare_llama_format()
        output_path = self.output_dir / "llama_training_data.json"
        
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        
        print(f"✅ Llama format saved: {output_path}")
        print(f"   📊 {len(data)} training examples")
        return output_path
    
    def save_prompt_completion_pairs(self):
        """Save simple prompt-completion pairs"""
        pairs = self.create_prompt_completion_pairs()
        output_path = self.output_dir / "prompt_completion_pairs.json"
        
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(pairs, f, indent=2, ensure_ascii=False)
        
        print(f"✅ Prompt-completion pairs saved: {output_path}")
        print(f"   📊 {len(pairs)} pairs")
        return output_path
    
    def save_split_datasets(self, train_ratio: float = 0.8):
        """Save train/validation splits"""
        train_examples, val_examples = self.split_dataset(train_ratio)
        
        train_data = {"examples": train_examples}
        val_data = {"examples": val_examples}
        
        train_path = self.output_dir / "train_dataset.json"
        val_path = self.output_dir / "validation_dataset.json"
        
        with open(train_path, 'w', encoding='utf-8') as f:
            json.dump(train_data, f, indent=2, ensure_ascii=False)
        
        with open(val_path, 'w', encoding='utf-8') as f:
            json.dump(val_data, f, indent=2, ensure_ascii=False)
        
        print(f"✅ Train/Val split saved:")
        print(f"   📈 Training: {len(train_examples)} examples → {train_path}")
        print(f"   📉 Validation: {len(val_examples)} examples → {val_path}")
        
        return train_path, val_path
    
    def generate_statistics(self):
        """Generate dataset statistics"""
        examples = self.dataset['examples']
        
        # Category distribution
        categories = {}
        for ex in examples:
            cat = ex['analysis']['category']
            categories[cat] = categories.get(cat, 0) + 1
        
        # Duration statistics
        durations = [ex['analysis']['duration'] for ex in examples]
        avg_duration = sum(durations) / len(durations)
        
        # Object/Animation counts
        total_objects = sum(len(ex.get('objects', [])) for ex in examples)
        total_animations = sum(len(ex.get('animations', [])) for ex in examples)
        
        stats = {
            "total_examples": len(examples),
            "categories": categories,
            "duration_stats": {
                "average": round(avg_duration, 2),
                "min": min(durations),
                "max": max(durations)
            },
            "content_stats": {
                "total_objects": total_objects,
                "total_animations": total_animations,
                "avg_objects_per_example": round(total_objects / len(examples), 2),
                "avg_animations_per_example": round(total_animations / len(examples), 2)
            },
            "generated_at": datetime.now().isoformat()
        }
        
        stats_path = self.output_dir / "dataset_statistics.json"
        with open(stats_path, 'w', encoding='utf-8') as f:
            json.dump(stats, f, indent=2, ensure_ascii=False)
        
        print(f"\n📊 Dataset Statistics:")
        print(f"   Total Examples: {stats['total_examples']}")
        print(f"   Categories: {dict(categories)}")
        print(f"   Avg Duration: {stats['duration_stats']['average']}s")
        print(f"   Total Objects: {stats['content_stats']['total_objects']}")
        print(f"   Total Animations: {stats['content_stats']['total_animations']}")
        print(f"   Stats saved: {stats_path}")
        
        return stats
    
    def prepare_all(self):
        """Prepare all training formats"""
        print("🚀 Starting training data preparation...\n")
        print(f"📁 Source: {self.dataset_path}")
        print(f"📂 Output: {self.output_dir}/\n")
        
        # Generate all formats
        self.save_openai_format()
        print()
        self.save_huggingface_format()
        print()
        self.save_llama_format()
        print()
        self.save_prompt_completion_pairs()
        print()
        self.save_split_datasets()
        print()
        self.generate_statistics()
        
        print(f"\n✨ All training data prepared successfully!")
        print(f"📦 Output directory: {self.output_dir.absolute()}")


def main():
    preparer = TrainingDataPreparer()
    preparer.prepare_all()


if __name__ == "__main__":
    main()
