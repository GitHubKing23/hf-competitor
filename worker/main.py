**Paste, save & close:**
```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class ModelInfo(BaseModel):
    id: str
    name: str
    task: str | None = None
    filename: str | None = None
    createdAt: str | None = None

class InferenceRequest(BaseModel):
    model: ModelInfo
    input: dict

@app.get("/health")
def health():
    return {"ok": True}

@app.post("/run")
def run(req: InferenceRequest):
    task = (req.model.task or "custom").lower()
    if task == "text-generation":
        prompt = req.input.get("prompt", "")
        return {"output": f"[demo:{req.model.name}] {prompt} ..."}
    elif task == "embedding":
        text = req.input.get("text", "")
        vec = [float(len(text) % 7)] * 8
        return {"embedding": vec}
    else:
        return {"echo": req.input, "model": req.model.id}
