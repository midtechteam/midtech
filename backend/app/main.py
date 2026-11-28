from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
from fastapi.staticfiles import StaticFiles
from .core.config import get_settings
from .core.logging import setup_logging, logger
from .api.routes import health, contact, products, careers, admin, homepage, pages


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    logger.info(f"{settings.APP_NAME} v{settings.APP_VERSION} initialized")
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    setup_logging(debug=settings.DEBUG)

    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        docs_url="/api/docs" if settings.DEBUG else None,
        redoc_url="/api/redoc" if settings.DEBUG else None,
        lifespan=lifespan,
    )

    # CORS
    origins = [origin.strip() for origin in settings.CORS_ORIGINS.split(",")]
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Routes
    prefix = "/api/v1"
    app.include_router(health.router, prefix=prefix, tags=["health"])
    app.include_router(contact.router, prefix=prefix, tags=["contact"])
    app.include_router(products.router, prefix=prefix, tags=["products"])
    app.include_router(careers.router, prefix=prefix, tags=["careers"])
    app.include_router(homepage.router, prefix=prefix, tags=["homepage"])
    app.include_router(pages.router, prefix=prefix, tags=["pages"])
    app.include_router(admin.router, prefix=prefix, tags=["admin"])

    # Static uploads directory mount
    backend_uploads = Path(__file__).resolve().parent.parent / "uploads"
    frontend_uploads = Path(__file__).resolve().parent.parent.parent / "frontend" / "public" / "uploads"
    active_uploads = frontend_uploads if frontend_uploads.exists() else backend_uploads
    active_uploads.mkdir(parents=True, exist_ok=True)
    app.mount("/uploads", StaticFiles(directory=str(active_uploads)), name="uploads")

    return app


app = create_app()
