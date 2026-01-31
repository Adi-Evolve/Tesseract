# AI Model Training Infrastructure

## Overview
This guide explains how to use the training infrastructure to fine-tune AI models on the Tesseract educational animation dataset (46 examples).

## Quick Start

### 1. Prepare Training Data
```bash
python prepare_training_data.py
```

This script generates multiple training formats in the `training_outputs/` directory:
- `openai_training_data.jsonl` - OpenAI fine-tuning format
- `huggingface_dataset.json` - Hugging Face format
- `llama_training_data.json` - Llama/Alpaca format
- `prompt_completion_pairs.json` - Simple pairs
- `train_dataset.json` - Training split (80%)
- `validation_dataset.json` - Validation split (20%)
- `dataset_statistics.json` - Dataset analytics

### 2. View Gallery
Open `gallery.html` in your browser to explore all 46 examples with:
- Category filtering (Physics, Chemistry, Mathematics, Biology)
- Search by title/formula/description
- Interactive modal with full details
- Statistics dashboard

## Training Options

### Option A: OpenAI Fine-Tuning

**Requirements:**
```bash
pip install openai
```

**Steps:**
1. Prepare data (already done above)
2. Upload training file:
```python
import openai

# Upload training file
with open("training_outputs/openai_training_data.jsonl", "rb") as f:
    response = openai.File.create(file=f, purpose="fine-tune")
    file_id = response.id
    print(f"File ID: {file_id}")
```

3. Create fine-tuning job:
```python
# Fine-tune GPT-3.5-turbo or GPT-4
openai.FineTuningJob.create(
    training_file=file_id,
    model="gpt-3.5-turbo",
    hyperparameters={
        "n_epochs": 3,
        "learning_rate_multiplier": 0.1
    }
)
```

4. Monitor progress:
```python
# List fine-tuning jobs
jobs = openai.FineTuningJob.list(limit=10)
for job in jobs.data:
    print(f"Job ID: {job.id}, Status: {job.status}")
```

**Cost Estimate:**
- GPT-3.5-turbo: ~$0.008/1K tokens (training) + $0.012/1K tokens (input inference)
- For 46 examples × 3 epochs ≈ $5-15 total

### Option B: Hugging Face Transformers

**Requirements:**
```bash
pip install transformers datasets torch accelerate peft bitsandbytes
```

**Training Script:**
```python
from datasets import load_dataset
from transformers import (
    AutoTokenizer,
    AutoModelForCausalLM,
    TrainingArguments,
    Trainer
)
from peft import LoraConfig, get_peft_model

# Load dataset
dataset = load_dataset('json', data_files='training_outputs/huggingface_dataset.json')

# Load base model (e.g., Llama-2-7B, Mistral-7B)
model_name = "mistralai/Mistral-7B-v0.1"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(
    model_name,
    load_in_8bit=True,  # Quantization for efficiency
    device_map="auto"
)

# LoRA configuration (parameter-efficient fine-tuning)
lora_config = LoraConfig(
    r=16,
    lora_alpha=32,
    target_modules=["q_proj", "v_proj"],
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM"
)

model = get_peft_model(model, lora_config)

# Training arguments
training_args = TrainingArguments(
    output_dir="./tesseract_model",
    num_train_epochs=3,
    per_device_train_batch_size=4,
    gradient_accumulation_steps=4,
    learning_rate=2e-4,
    fp16=True,
    logging_steps=10,
    save_strategy="epoch",
    evaluation_strategy="epoch"
)

# Train
trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=dataset['train'],
    eval_dataset=dataset['validation']
)

trainer.train()
```

**Hardware Requirements:**
- GPU: NVIDIA with 16GB+ VRAM (RTX 4080, A10, T4)
- RAM: 32GB+ recommended
- Storage: 50GB for model + checkpoints

### Option C: Local LLM with Axolotl

**Requirements:**
```bash
git clone https://github.com/OpenAccess-AI-Collective/axolotl
cd axolotl
pip install -e .
```

**Configuration (config.yaml):**
```yaml
base_model: mistralai/Mistral-7B-v0.1
model_type: MistralForCausalLM
tokenizer_type: LlamaTokenizer

load_in_8bit: true
adapter: lora
lora_r: 16
lora_alpha: 32
lora_dropout: 0.05
lora_target_modules:
  - q_proj
  - v_proj

datasets:
  - path: training_outputs/llama_training_data.json
    type: alpaca

sequence_len: 2048
num_epochs: 3
micro_batch_size: 4
gradient_accumulation_steps: 4
learning_rate: 0.0002

output_dir: ./tesseract_lora_output
```

**Run training:**
```bash
accelerate launch -m axolotl.cli.train config.yaml
```

### Option D: Using LangSmith for Tracking

**Setup:**
```bash
pip install langsmith
export LANGCHAIN_TRACING_V2=true
export LANGCHAIN_API_KEY="your-api-key"
export LANGCHAIN_PROJECT="tesseract-animations"
```

**Track generations:**
```python
from langsmith import Client

client = Client()

# Log each generation attempt
client.create_run(
    name="animation_generation",
    inputs={"prompt": "Create visualization for SHM"},
    outputs={"animation_json": {...}},
    run_type="chain"
)
```

## Evaluation Metrics

### 1. Structural Validity
```python
def validate_structure(generated_json):
    required_keys = ['analysis', 'objects', 'animations', 'stages', 'narration']
    return all(key in generated_json for key in required_keys)
```

### 2. Position Correctness
```python
def validate_positions(objects):
    for obj in objects:
        if 'x' not in obj or 'y' not in obj:
            return False
        if not (-500 <= obj['x'] <= 500 and -500 <= obj['y'] <= 500):
            return False
    return True
```

### 3. Animation Coherence
```python
def validate_animations(animations, duration):
    for anim in animations:
        if anim['from'] >= anim['to']:
            return False
        if anim['to'] > duration:
            return False
    return True
```

## Expected Results

**After Training:**
- Model can generate valid JSON structures for new topics
- Proper object positioning using learned patterns
- Coherent animation sequences with correct timing
- Educational narration matching visualization flow

**Inference Example:**
```python
prompt = """Create an educational animation for: Doppler Effect

Category: Physics - Waves
Description: Visualize how frequency changes with relative motion
Duration: 15 seconds
Formula: f' = f(v ± v₀)/(v ∓ vₛ)
"""

# Model generates complete JSON specification
response = model.generate(prompt)
animation_json = json.loads(response)
```

## Dataset Statistics

Run `prepare_training_data.py` to see current statistics:
- **Total Examples:** 46
- **Categories:** Physics, Chemistry, Mathematics, Biology
- **Average Duration:** ~15 seconds
- **Total Objects:** 200+ unique objects
- **Total Animations:** 300+ animation sequences

## Cost Comparison

| Method | Setup Time | Training Time | Cost | GPU Required |
|--------|-----------|--------------|------|--------------|
| OpenAI Fine-tuning | 5 min | 30-60 min | $5-15 | No |
| Hugging Face LoRA | 30 min | 2-4 hours | Free* | Yes (16GB+) |
| Axolotl | 60 min | 3-6 hours | Free* | Yes (16GB+) |
| Local Full Fine-tune | 60 min | 8-12 hours | Free* | Yes (24GB+) |

*Free if you have GPU access (Colab, Kaggle, local hardware)

## Next Steps

1. **Expand Dataset:** Add more examples in specialized domains
2. **Multi-Modal:** Include image/video references for better training
3. **Reinforcement Learning:** Use RLHF to optimize generated animations
4. **Production API:** Deploy fine-tuned model as FastAPI endpoint

## Troubleshooting

**Issue: Out of Memory**
- Solution: Use `load_in_8bit=True` or `load_in_4bit=True`
- Reduce batch size and increase gradient accumulation

**Issue: Model generates invalid JSON**
- Solution: Add schema validation layer post-generation
- Increase training epochs or adjust learning rate

**Issue: Poor animation quality**
- Solution: Curate higher quality examples
- Add negative examples (what NOT to do)

## Resources

- [OpenAI Fine-tuning Docs](https://platform.openai.com/docs/guides/fine-tuning)
- [Hugging Face PEFT Guide](https://huggingface.co/docs/peft/index)
- [Axolotl Repository](https://github.com/OpenAccess-AI-Collective/axolotl)
- [LangSmith Tracing](https://docs.smith.langchain.com/)
