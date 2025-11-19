from fastapi import FastAPI, WebSocket, UploadFile, File, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import uvicorn
import asyncio
from trainer import trainer
import json

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "ok"}

@app.exception_handler(ValueError)
async def value_error_exception_handler(request, exc):
    return JSONResponse(
        status_code=400,
        content={"message": str(exc)},
    )

class TrainingConfig(BaseModel):
    epochs: int = 10
    batch_size: int = 32

class GenerateRequest(BaseModel):
    prompt: str
    max_tokens: int = 50
    temperature: float = 1.0

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    content = await file.read()
    text = content.decode("utf-8")
    trainer.initialize_model(text=text)
    return {"message": "File uploaded and model initialized", "vocab_size": trainer.config.vocab_size}

class DatasetRequest(BaseModel):
    name: str

@app.post("/datasets/load")
async def load_dataset(req: DatasetRequest):
    try:
        trainer.initialize_model(dataset_name=req.name)
        return {"message": f"Dataset {req.name} loaded", "vocab_size": trainer.config.vocab_size}
    except Exception as e:
        raise ValueError(f"Failed to load dataset: {str(e)}")

@app.post("/train/start")
async def start_training(config: TrainingConfig):
    try:
        if trainer.is_training:
            return {"message": "Training already in progress"}
        trainer.start_training(batch_size=config.batch_size, epochs=config.epochs)
        return {"message": "Training started"}
    except Exception as e:
        import traceback
        traceback.print_exc()
        return JSONResponse(status_code=400, content={"message": f"Failed to start training: {str(e)}"})

@app.post("/train/stop")
async def stop_training():
    trainer.stop_training()
    return {"message": "Training stopped"}

@app.post("/generate")
async def generate_text(req: GenerateRequest):
    text, activations = trainer.generate(req.prompt, req.max_tokens, req.temperature)
    return {"text": text, "activations": activations}

@app.get("/system/hardware")
async def get_hardware_info():
    return trainer.get_hardware_info()

class SaveModelRequest(BaseModel):
    name: str

@app.post("/models/save")
async def save_model_endpoint(req: SaveModelRequest):
    try:
        model_id = trainer.save_checkpoint(req.name)
        return {"message": f"Model saved successfully", "id": model_id}
    except Exception as e:
        raise ValueError(str(e))

@app.get("/models/list")
async def list_models_endpoint():
    from database import list_models
    return {"models": list_models()}

class LoadModelRequest(BaseModel):
    id: int

@app.post("/models/load")
async def load_model_endpoint(req: LoadModelRequest):
    try:
        name = trainer.load_checkpoint(req.id)
        return {"message": f"Model '{name}' loaded successfully"}
    except Exception as e:
        raise ValueError(str(e))

class DeleteModelRequest(BaseModel):
    id: int

@app.delete("/models/delete")
async def delete_model_endpoint(req: DeleteModelRequest):
    from database import delete_model
    try:
        delete_model(req.id)
        return {"message": "Model deleted successfully"}
    except Exception as e:
        raise ValueError(str(e))

class PredictRequest(BaseModel):
    prompt: str
    top_k: int = 10

@app.post("/predict")
async def predict_next_word(req: PredictRequest):
    predictions = trainer.predict_next_word(req.prompt, req.top_k)
    return {"predictions": predictions}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print("WebSocket connected!")
    
    # Get the running loop to schedule coroutines from other threads
    loop = asyncio.get_running_loop()
    
    def send_metrics_sync(data):
        asyncio.run_coroutine_threadsafe(websocket.send_json({"type": "metrics", "data": data}), loop)
        
    def send_embeddings_sync(data):
        asyncio.run_coroutine_threadsafe(websocket.send_json({"type": "embeddings", "data": data}), loop)
        
    trainer.metrics_callback = send_metrics_sync
    trainer.embedding_callback = send_embeddings_sync
    
    try:
        while True:
            await websocket.receive_text() # Keep connection alive
    except:
        trainer.metrics_callback = None
        trainer.embedding_callback = None

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
