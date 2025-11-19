import torch
from torch.utils.data import Dataset
import re

class SimpleTokenizer:
    def __init__(self, text=None):
        self.chars = sorted(list(set(text))) if text else []
        self.vocab_size = len(self.chars)
        self.stoi = { ch:i for i,ch in enumerate(self.chars) }
        self.itos = { i:ch for i,ch in enumerate(self.chars) }
        self.pad_token_id = 0 # Assuming 0 is valid, but for simple char level it's fine. 
        # Ideally we should reserve special tokens.
        
    def train(self, text):
        self.chars = sorted(list(set(text)))
        self.vocab_size = len(self.chars)
        self.stoi = { ch:i for i,ch in enumerate(self.chars) }
        self.itos = { i:ch for i,ch in enumerate(self.chars) }

    def encode(self, text):
        return [self.stoi.get(c, 0) for c in text] # Handle unknown chars gracefully-ish

    def decode(self, ids):
        return ''.join([self.itos.get(i, '') for i in ids])

class TextDataset(Dataset):
    def __init__(self, text, tokenizer, block_size):
        self.tokenizer = tokenizer
        self.data = torch.tensor(self.tokenizer.encode(text), dtype=torch.long)
        self.block_size = block_size

    def __len__(self):
        return len(self.data) - self.block_size

    def __getitem__(self, idx):
        chunk = self.data[idx:idx + self.block_size + 1]
        x = chunk[:-1]
        y = chunk[1:]
        return x, y

def load_data(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        text = f.read()
    return text
