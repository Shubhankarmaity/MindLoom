from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.config.settings import settings
from app.api.router import api_router
import time

app = FastAPI(
    title="MindLoom - AI Services",
    description="AI microservices for psychological assessment and therapy",
    version="0.1.0",
    docs_url="/ai/docs" if settings.DEBUG else None,
    redoc_url="/ai/redoc" if settings.DEBUG else None,
)

# ──── CORS ────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ──── API Key Verification ────
@app.middleware("http")
async def verify_api_key(request: Request, call_next):
    # Skip for health check and docs
    if request.url.path in ["/health", "/ai/docs", "/ai/redoc", "/openapi.json"]:
        return await call_next(request)

    api_key = request.headers.get("X-Internal-API-Key")
    if api_key != settings.INTERNAL_API_KEY:
        return JSONResponse(
            status_code=401,
            content={"success": False, "error": {"code": "UNAUTHORIZED", "message": "Invalid API key"}},
        )
    return await call_next(request)


# ──── Request Timing ────
@app.middleware("http")
async def add_process_time(request: Request, call_next):
    start = time.time()
    response = await call_next(request)
    process_time = time.time() - start
    response.headers["X-Process-Time"] = str(round(process_time * 1000, 2))
    return response


# ──── Health Check ────
@app.get("/health")
async def health_check():
    return {
        "success": True,
        "data": {
            "status": "healthy",
            "service": "ai-services",
            "version": "0.1.0",
        },
        "message": "OK",
    }


# ──── Register Routes ────
app.include_router(api_router, prefix="/ai/v1")
