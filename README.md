# Toy LLM - Educational Language Model Platform

An interactive platform for training and experimenting with small-scale language models. Built for educational purposes to understand LLM training, fine-tuning, and inference.

## Features

- 🚀 **Model Training**: Train a toy GPT model from scratch
- 📊 **Real-time Monitoring**: Live training metrics, loss curves, and perplexity tracking
- 💾 **Model Persistence**: Save and load trained models
- 🎮 **Interactive Playground**: Test your model with custom prompts
- 🔧 **Hardware Optimization**: Automatic detection and optimization for Mac Silicon (MPS) and NVIDIA GPUs
- 📈 **Visualizations**: Training progress, loss curves, and perplexity metrics

## Tech Stack

### Backend
- **FastAPI**: High-performance async API
- **PyTorch**: Deep learning framework
- **SQLite**: Model persistence
- **WebSocket**: Real-time training updates

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Recharts**: Data visualization

## Getting Started

### Prerequisites
- Python 3.8+
- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/toy-llm.git
cd toy-llm
```

2. Install backend dependencies:
```bash
cd backend
pip install -r requirements.txt
```

3. Install frontend dependencies:
```bash
cd frontend
npm install
```

### Running the Application

Use the unified startup script:
```bash
./start.sh
```

This will:
- Start the FastAPI backend on `http://localhost:8000`
- Start the Next.js frontend on `http://localhost:3000`
- Open your browser automatically

Or run components separately:

**Backend:**
```bash
cd backend
uvicorn main:app --reload
```

**Frontend:**
```bash
cd frontend
npm run dev
```

## Usage

1. **Upload Data**: Upload a text file or select a public dataset (Wikipedia IT)
2. **Configure Training**: Set epochs, batch size, and other parameters
3. **Train**: Start training and monitor real-time metrics
4. **Save Model**: Save your trained model to the database
5. **Test**: Use the Model Playground to generate text with your model
6. **Load Models**: Reload previously saved models for further training or inference

## Project Structure

```
toy-llm/
├── backend/
│   ├── main.py           # FastAPI application
│   ├── trainer.py        # Training logic and model
│   ├── model.py          # ToyGPT architecture
│   ├── tokenizer.py      # Character-level tokenizer
│   ├── database.py       # Model persistence
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/          # Next.js pages
│   │   └── components/   # React components
│   ├── package.json
│   └── tailwind.config.ts
└── start.sh              # Unified startup script
```

## Model Architecture

- **Type**: Transformer-based GPT (decoder-only)
- **Tokenization**: Character-level
- **Layers**: 4 transformer blocks
- **Embedding Dimension**: 128
- **Attention Heads**: 4
- **Context Window**: 128 tokens

## Hardware Support

The platform automatically detects and optimizes for:
- **Mac Silicon (MPS)**: Apple M1/M2/M3 chips
- **NVIDIA GPUs (CUDA)**: CUDA-compatible GPUs
- **CPU**: Fallback for systems without GPU acceleration

## License

MIT License - see LICENSE file for details

## Acknowledgments

Built as an educational project to understand language model training and deployment.
