from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .routers import admin, auth, catalog, orders

app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="API REST para personalización 3D, inventario por talla y checkout de NEONTHREAD.",
)

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(catalog.router)
app.include_router(orders.router)
app.include_router(admin.router)


@app.get("/api/health", tags=["Telemetría"])
def health_check() -> dict:
    return {
        "status": "ONLINE",
        "system": "NEONTHREAD_V1.0",
        "engine": "FastAPI + Python",
    }
