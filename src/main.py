from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.transport.websocket_server import router
from configs.settings import settings

app = FastAPI(title=settings.APP_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)

@app.get("/health")
async def health_check():
    return {"status": "running", "model": settings.GEMINI_MODEL}
