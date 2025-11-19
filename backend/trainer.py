import torch
import torch.optim as optim
from torch.utils.data import DataLoader
from model import ToyGPT, ToyGPTConfig
from data import TextDataset, SimpleTokenizer, load_data
import threading
import time
import asyncio
import numpy as np
from sklearn.decomposition import PCA

class Trainer:
    def __init__(self):
        self.model = None
        self.optimizer = None
        self.tokenizer = SimpleTokenizer()
        self.is_training = False
        self.stop_event = threading.Event()
        self.config = ToyGPTConfig()
        
        # Hardware detection
        self.device, self.device_name = self.detect_hardware()
        print(f"🚀 Hardware detected: {self.device_name}")
        
        self.metrics_callback = None
        self.embedding_callback = None
        self.train_dataset = None
        self.dataset_text = ""
    
    def detect_hardware(self):
        """Detect available hardware and return device and name."""
        if torch.backends.mps.is_available():
            return 'mps', 'Mac Silicon (MPS)'
        elif torch.cuda.is_available():
            return 'cuda', f'NVIDIA {torch.cuda.get_device_name(0)}'
        else:
            return 'cpu', 'CPU'
    
    def get_hardware_info(self):
        """Return hardware information."""
        return {
            "device": self.device,
            "name": self.device_name,
            "optimized": self.device in ['mps', 'cuda']
        }

    def initialize_model(self, text=None, dataset_name=None):
        print(f"initialize_model called with text={bool(text)}, dataset_name={dataset_name}")
        if dataset_name == "wikipedia-it":
            print("Loading Wikipedia IT dataset (via wikimedia/wikipedia)...")
            # Load wikimedia/wikipedia (Parquet based, no script error)
            from datasets import load_dataset
            try:
                dataset = load_dataset("wikimedia/wikipedia", "20231101.it", split="train", streaming=True)
                print("Dataset loaded from Hugging Face. Iterating...")
                # Take first 1000 examples and concatenate
                iterator = iter(dataset)
                text = ""
                for i in range(1000):
                    try:
                        text += next(iterator)['text']
                    except StopIteration:
                        break
                print(f"Iteration complete. Text length: {len(text)}")
                self.train_dataset = TextDataset(text[:1000000], self.tokenizer, self.config.block_size) # Limit to 1MB
                print(f"Loaded {len(text)} chars from Wikipedia IT. Dataset object created.")
            except Exception as e:
                print(f"Error loading dataset: {e}")
                import traceback
                traceback.print_exc()
                raise e
        
        if not text:
            print("Error: No text provided.")
            raise ValueError("No text provided and no valid dataset selected")

        self.dataset_text = text
        # Train tokenizer on the text to build vocabulary
        print(f"Training tokenizer on {len(text)} chars...")
        self.tokenizer.train(text)
        print(f"Tokenizer trained. Vocab size: {self.tokenizer.vocab_size}")

        # Create dataset from text
        self.train_dataset = TextDataset(text, self.tokenizer, self.config.block_size)
        print(f"Created TextDataset with {len(text)} chars")
        
        self.config.vocab_size = self.tokenizer.vocab_size
        self.model = ToyGPT(self.config).to(self.device)
        self.optimizer = optim.AdamW(self.model.parameters(), lr=1e-3)
        print(f"Model initialized on {self.device} with vocab size {self.config.vocab_size}")

    def train_step(self, x, y):
        self.model.train()
        x, y = x.to(self.device), y.to(self.device)
        self.optimizer.zero_grad()
        logits, loss, embeddings = self.model(x, y) # Keep y for loss calculation
        loss.backward()
        self.optimizer.step()
        return loss.item(), embeddings

    def start_training(self, batch_size=32, epochs=10):
        if not self.model:
            raise ValueError("Model not initialized. Upload data first.")
        if not self.train_dataset:
            raise ValueError("Training data not prepared. Call initialize_model with text or dataset_name.")
        
        self.is_training = True
        self.stop_event.clear()
        
        dataloader = DataLoader(self.train_dataset, batch_size=batch_size, shuffle=True)
        
        threading.Thread(target=self._training_loop, args=(dataloader, epochs)).start()

    def stop_training(self):
        self.is_training = False
        self.stop_event.set()

    def _training_loop(self, dataloader, epochs):
        print("Training loop started!")
        step = 0
        total_steps = len(dataloader) * epochs
        
        # Tokens to watch - expanded to 50 common Italian words
        watch_tokens = [
            "il", "la", "che", "e", "di", "un", "in", "non", "a", "è",
            "per", "una", "sono", "si", "con", "da", "su", "come", "più", "ma",
            "al", "dei", "nel", "della", "alla", "gli", "anche", "se", "o", "ha",
            "era", "suo", "lui", "lei", "noi", "voi", "loro", "mio", "tuo", "suo",
            "questo", "quello", "qui", "là", "ora", "poi", "già", "ancora", "sempre", "mai"
        ]

        for epoch in range(epochs):
            if self.stop_event.is_set(): break
            for x, y in dataloader:
                if self.stop_event.is_set(): break
                
                loss, embeddings = self.train_step(x, y)
                
                if step % 10 == 0 and self.metrics_callback:
                    # Calculate perplexity
                    perplexity = np.exp(loss) if loss < 100 else float('inf')
                    
                    self.metrics_callback({
                        "step": step, 
                        "loss": loss, 
                        "perplexity": perplexity,
                        "epoch": epoch,
                        "total_steps": total_steps,
                        "progress": step / total_steps
                    })

                if self.stop_event.is_set():
                    print("Training stopped by user")
                    break
        
                step += 1
                time.sleep(0.01) # Yield control slightly
        
        self.is_training = False
        print("Training completed!")
        
        # Auto-save model at end of training
        try:
            from datetime import datetime
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            model_name = f"model_{timestamp}"
            model_id = self.save_checkpoint(model_name)
            print(f"✅ Model auto-saved as '{model_name}' (ID: {model_id})")
        except Exception as e:
            print(f"⚠️ Failed to auto-save model: {e}")

    def generate(self, prompt, max_new_tokens=50, temperature=1.0):
        if not self.model:
            return "Model not initialized."
        
        self.model.eval()
        idx = torch.tensor(self.tokenizer.encode(prompt), dtype=torch.long, device=self.device).unsqueeze(0)
        
        # Capture activations for visualization
        activations = []
        
        for _ in range(max_new_tokens):
            idx_cond = idx[:, -self.config.block_size:]
            
            # Forward pass with activation capture
            with torch.no_grad():
                # Token embedding
                tok_emb = self.model.transformer.wte(idx_cond)
                pos = torch.arange(0, idx_cond.size(1), dtype=torch.long, device=self.device)
                pos_emb = self.model.transformer.wpe(pos)
                x = self.model.transformer.drop(tok_emb + pos_emb)
                
                layer_activations = []
                layer_activations.append(x.mean(dim=(0, 1)).cpu().numpy()[:8].tolist())  # Input embedding
                
                # Through transformer blocks
                for block in self.model.transformer.h:
                    x = block(x)
                    layer_activations.append(x.mean(dim=(0, 1)).cpu().numpy()[:8].tolist())
                
                x = self.model.transformer.ln_f(x)
                logits = self.model.lm_head(x[:, [-1], :])
                
                layer_activations.append(logits.mean(dim=(0, 1)).cpu().numpy()[:8].tolist())  # Output
                
                activations = layer_activations
            
            logits = logits[:, -1, :] / temperature
            probs = torch.nn.functional.softmax(logits, dim=-1)
            idx_next = torch.multinomial(probs, num_samples=1)
            idx = torch.cat((idx, idx_next), dim=1)
        
        return self.tokenizer.decode(idx[0].tolist()), activations
    
    def save_checkpoint(self, name: str):
        """Save current model to database (works during or after training)."""
        if not self.model:
            raise ValueError("No model to save")
        
        from database import save_model
        
        config_dict = {
            "vocab_size": self.config.vocab_size,
            "block_size": self.config.block_size,
            "n_layer": self.config.n_layer,
            "n_head": self.config.n_head,
            "n_embd": self.config.n_embd,
            "dropout": self.config.dropout
        }
        
        model_state = self.model.state_dict()
        
        model_id = save_model(
            name=name,
            vocab_size=self.config.vocab_size,
            config=config_dict,
            model_state=model_state,
            tokenizer_chars=self.tokenizer.chars
        )
        
        return model_id
    
    def load_checkpoint(self, model_id: int):
        """Load model from database."""
        from database import load_model
        
        data = load_model(model_id)
        
        # Restore tokenizer
        self.tokenizer.chars = data["tokenizer_chars"]
        self.tokenizer.vocab_size = len(self.tokenizer.chars)
        self.tokenizer.stoi = {ch: i for i, ch in enumerate(self.tokenizer.chars)}
        self.tokenizer.itos = {i: ch for i, ch in enumerate(self.tokenizer.chars)}
        
        # Restore config
        config_dict = data["config"]
        self.config.vocab_size = config_dict["vocab_size"]
        self.config.block_size = config_dict["block_size"]
        self.config.n_layer = config_dict["n_layer"]
        self.config.n_head = config_dict["n_head"]
        self.config.n_embd = config_dict["n_embd"]
        self.config.dropout = config_dict["dropout"]
        
        # Restore model
        self.model = ToyGPT(self.config).to(self.device)
        self.model.load_state_dict(data["model_state"])
        self.optimizer = optim.AdamW(self.model.parameters(), lr=1e-3)
        
        print(f"✅ Model '{data['name']}' loaded successfully")
        return data["name"]
    
    def predict_next_word(self, prompt: str, top_k: int = 10):
        """Predict next word probabilities using beam search."""
        if not self.model:
            return []
        
        self.model.eval()
        
        # Ensure prompt ends with space to predict NEXT word
        if prompt and not prompt.endswith(' '):
            prompt = prompt + ' '
        
        # Use beam search to find most likely next words
        beam_width = 15  # Track top 15 beams
        beams = []  # List of (sequence, probability, word)
        
        # Initialize beam with empty sequence
        idx_start = torch.tensor(self.tokenizer.encode(prompt), dtype=torch.long, device=self.device).unsqueeze(0)
        
        with torch.no_grad():
            # Generate first character with highest probabilities
            idx_cond = idx_start[:, -self.config.block_size:]
            logits, _, _ = self.model(idx_cond)
            probs = torch.nn.functional.softmax(logits[:, -1, :], dim=-1)
            
            # Get top beam_width starting characters
            top_probs, top_indices = torch.topk(probs[0], beam_width)
            
            for prob, char_idx in zip(top_probs.tolist(), top_indices.tolist()):
                char = self.tokenizer.chars[char_idx]
                if char != ' ':  # Skip spaces as first character
                    beams.append((
                        torch.cat([idx_start, torch.tensor([[char_idx]], device=self.device)], dim=1),
                        prob,
                        char
                    ))
            
            # Expand beams until we have complete words
            completed_words = {}
            max_steps = 25
            
            for step in range(max_steps):
                new_beams = []
                
                for seq, seq_prob, word_so_far in beams:
                    # Check if word is complete
                    if len(word_so_far) > 1 and word_so_far[-1] in [' ', '.', ',', '!', '?', '\n', ';', ':', '-']:
                        # Word complete - extract it
                        complete_word = word_so_far.rstrip(' .,!?\n;:-')
                        if len(complete_word) > 1:
                            if complete_word not in completed_words:
                                completed_words[complete_word] = seq_prob
                            else:
                                completed_words[complete_word] = max(completed_words[complete_word], seq_prob)
                        continue
                    
                    # Generate next character
                    idx_cond = seq[:, -self.config.block_size:]
                    logits, _, _ = self.model(idx_cond)
                    probs = torch.nn.functional.softmax(logits[:, -1, :], dim=-1)
                    
                    # Get top 3 next characters for this beam
                    top_probs, top_indices = torch.topk(probs[0], 3)
                    
                    for prob, char_idx in zip(top_probs.tolist(), top_indices.tolist()):
                        char = self.tokenizer.chars[char_idx]
                        new_seq = torch.cat([seq, torch.tensor([[char_idx]], device=self.device)], dim=1)
                        new_prob = seq_prob * prob
                        new_word = word_so_far + char
                        new_beams.append((new_seq, new_prob, new_word))
                
                # Keep only top beam_width beams
                new_beams.sort(key=lambda x: x[1], reverse=True)
                beams = new_beams[:beam_width]
                
                # Stop if we have enough completed words
                if len(completed_words) >= top_k:
                    break
            
            # Add any remaining incomplete beams as completed words
            for seq, seq_prob, word_so_far in beams:
                word = word_so_far.rstrip(' .,!?\n;:-')
                if len(word) > 1:
                    if word not in completed_words:
                        completed_words[word] = seq_prob
        
        # Convert to predictions list
        predictions = []
        total_prob = sum(completed_words.values())
        
        for word, prob in sorted(completed_words.items(), key=lambda x: x[1], reverse=True)[:top_k]:
            predictions.append({
                "token": word,
                "probability": prob / total_prob if total_prob > 0 else prob
            })
        
        return predictions

trainer = Trainer()
