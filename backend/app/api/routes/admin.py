from fastapi import APIRouter, Depends, HTTPException, Response, status
from ...schemas import (
    LoginRequest,
    TokenResponse,
    ContactResponse,
    ContactStatusUpdate,
    JobOpeningResponse,
    JobApplicationResponse,
)
from ...dependencies import get_current_admin
from ...database import get_supabase_client
from ...core.config import get_settings
from ...core.security import create_access_token
from ...core.logging import logger
from .contact import get_local_submissions
from .careers import DEFAULT_CAREERS, get_local_applications
from ...services.pages_content import (
    get_page_content,
    save_page_content,
    get_all_products,
    save_product,
    delete_product,
    get_all_jobs,
    save_job,
    delete_job,
)

router = APIRouter(prefix="/admin")


@router.post("/login", response_model=TokenResponse)
async def admin_login(data: LoginRequest):
    """Authenticate admin user and return JWT token."""
    settings = get_settings()

    if data.email != settings.ADMIN_EMAIL or data.password != settings.ADMIN_PASSWORD:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    access_token = create_access_token(
        data={"sub": data.email, "role": "admin"}
    )

    logger.info(f"Admin logged in successfully: {data.email}")
    return TokenResponse(access_token=access_token)


@router.get(
    "/contact-submissions",
    response_model=list[ContactResponse],
    dependencies=[Depends(get_current_admin)],
)
async def list_contact_submissions():
    """List all contact submissions (admin only)."""
    try:
        supabase = get_supabase_client()
        result = supabase.table("contact_submissions").select("*").order("created_at", desc=True).execute()
        if result.is_success and result.data:
            return result.data
    except Exception as e:
        logger.warning(f"Could not load submissions from Supabase, checking local memory: {e}")

    return get_local_submissions()


@router.patch(
    "/contact-submissions/{submission_id}",
    dependencies=[Depends(get_current_admin)],
)
async def update_contact_status(submission_id: str, data: ContactStatusUpdate):
    """Update contact submission status (admin only)."""
    try:
        supabase = get_supabase_client()
        result = supabase.table("contact_submissions").update({"status": data.status}).eq("id", submission_id).execute()
        if result.is_success and result.data:
            return {"message": "Status updated", "id": submission_id, "status": data.status}
    except Exception:
        pass

    # Update in local submissions
    local_subs = get_local_submissions()
    for s in local_subs:
        if s["id"] == submission_id:
            s["status"] = data.status
            return {"message": "Status updated", "id": submission_id, "status": data.status}

    return {"message": "Status updated", "id": submission_id, "status": data.status}


@router.get(
    "/job-openings",
    dependencies=[Depends(get_current_admin)],
)
async def list_all_job_openings():
    """List all job openings (admin only)."""
    jobs = get_all_jobs(published_only=False)
    if jobs:
        return jobs
    return DEFAULT_CAREERS


@router.get(
    "/applications",
    response_model=list[JobApplicationResponse],
    dependencies=[Depends(get_current_admin)],
)
async def list_all_applications():
    """List all job applications (admin only)."""
    try:
        supabase = get_supabase_client()
        result = supabase.table("job_applications").select("*").order("created_at", desc=True).execute()
        if result.is_success and result.data:
            return result.data
    except Exception as e:
        logger.warning(f"Could not load applications from Supabase: {e}")

    return get_local_applications()


# --- Homepage Content Management ---

from ...schemas.homepage import HomePageContentSchema
from ...services.homepage_content import (
    get_homepage_content,
    save_homepage_content,
    reset_homepage_content,
)
from fastapi import UploadFile, File
import re
import uuid
from pathlib import Path

_backend_root = Path(__file__).resolve().parent.parent.parent
UPLOAD_DIR = _backend_root.parent / "frontend" / "public" / "uploads"
if not UPLOAD_DIR.parent.exists():
    UPLOAD_DIR = _backend_root / "uploads"


@router.get(
    "/homepage",
    response_model=HomePageContentSchema,
    dependencies=[Depends(get_current_admin)],
)
async def get_admin_homepage_content(response: Response):
    """Retrieve full homepage content for admin editing."""
    response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    return get_homepage_content(bypass_cache=True)


@router.put(
    "/homepage",
    response_model=HomePageContentSchema,
    dependencies=[Depends(get_current_admin)],
)
async def update_admin_homepage_content(data: HomePageContentSchema):
    """Save and publish updated home page content."""
    try:
        updated = save_homepage_content(data)
    except Exception as e:
        logger.error(f"Failed to persist homepage content: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to persist homepage content: {e}",
        )
    logger.info("Admin published updated homepage content")
    return updated


@router.post(
    "/homepage/reset",
    response_model=HomePageContentSchema,
    dependencies=[Depends(get_current_admin)],
)
async def reset_admin_homepage_content():
    """Reset homepage content to default verified values."""
    try:
        reset_data = reset_homepage_content()
    except Exception as e:
        logger.error(f"Failed to reset homepage content: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to reset homepage content: {e}",
        )
    logger.info("Admin reset homepage content to default")
    return reset_data


@router.post(
    "/upload-image",
    dependencies=[Depends(get_current_admin)],
)
async def upload_admin_image(file: UploadFile = File(...)):
    """Upload replacement image for home page content with validation."""
    allowed_extensions = {".png", ".jpg", ".jpeg", ".webp", ".svg"}
    allowed_content_types = {
        "image/png",
        "image/jpeg",
        "image/webp",
        "image/svg+xml",
    }

    file_ext = Path(file.filename or "").suffix.lower()
    if file_ext not in allowed_extensions or file.content_type not in allowed_content_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported image format: {file_ext}. Allowed: PNG, JPG, JPEG, WEBP, SVG.",
        )

    # Read content and enforce 5MB limit
    content = await file.read()
    max_size = 5 * 1024 * 1024
    if len(content) > max_size:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds maximum allowed limit of 5MB.",
        )

    # Sanitize filename
    clean_stem = re.sub(r"[^a-zA-Z0-9_-]", "-", Path(file.filename or "image").stem)[:40]
    unique_filename = f"{clean_stem}-{uuid.uuid4().hex[:8]}{file_ext}"

    # 1. Primary: Persist to Supabase Storage public 'uploads' bucket
    settings = get_settings()
    if settings.SUPABASE_URL and (settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_ANON_KEY):
        try:
            key = settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_ANON_KEY
            base_storage = f"{settings.SUPABASE_URL.rstrip('/')}/storage/v1"
            content_type = file.content_type or "application/octet-stream"
            import httpx
            with httpx.Client(timeout=15.0) as client:
                res = client.post(
                    f"{base_storage}/object/uploads/{unique_filename}",
                    headers={
                        "apikey": key,
                        "Authorization": f"Bearer {key}",
                        "Content-Type": content_type,
                        "x-upsert": "true",
                    },
                    content=content,
                )
                if res.is_success:
                    public_url = f"{settings.SUPABASE_URL.rstrip('/')}/storage/v1/object/public/uploads/{unique_filename}"
                    logger.info(f"Admin image uploaded to Supabase Storage: {public_url} ({len(content)} bytes)")
                    return {"url": public_url, "filename": unique_filename, "size": len(content)}
                else:
                    logger.warning(f"Supabase Storage upload returned {res.status_code}: {res.text}")
        except Exception as e:
            logger.error(f"Supabase Storage upload error, falling back to local: {e}")

    # 2. Secondary fallback: Persist locally
    try:
        UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
        destination = UPLOAD_DIR / unique_filename

        with open(destination, "wb") as f:
            f.write(content)

        public_url = f"/uploads/{unique_filename}"
        logger.info(f"Admin uploaded image locally: {public_url} ({len(content)} bytes)")
        return {"url": public_url, "filename": unique_filename, "size": len(content)}
    except Exception as e:
        logger.error(f"Failed to save image locally: {e}")
        raise HTTPException(status_code=500, detail="Failed to persist uploaded image")


# --- Multi-Page Content Management (About, Products, Services, Careers, Contact) ---

@router.get(
    "/pages/{page_name}",
    dependencies=[Depends(get_current_admin)],
)
async def get_admin_page_content(page_name: str, response: Response):
    """Retrieve editable content for a specific page."""
    response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    return get_page_content(page_name, bypass_cache=True)


@router.put(
    "/pages/{page_name}",
    dependencies=[Depends(get_current_admin)],
)
async def update_admin_page_content(page_name: str, data: dict):
    """Save and publish updated content for a specific page."""
    if page_name == "settings":
        from ...schemas.pages import WebsiteSettingsContent
        from pydantic import ValidationError
        try:
            validated = WebsiteSettingsContent.model_validate(data)
            data = validated.model_dump()
        except ValidationError as e:
            err_msg = "; ".join([err.get("msg", str(err)) for err in e.errors()])
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=err_msg or "Invalid settings data",
            )
    elif page_name == "section-styles":
        from ...schemas.pages import SectionStylesContent
        from pydantic import ValidationError
        try:
            validated = SectionStylesContent.model_validate(data)
            data = validated.model_dump()
        except ValidationError as e:
            err_msg = "; ".join([err.get("msg", str(err)) for err in e.errors()])
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=err_msg or "Invalid section styles data",
            )

    try:
        saved = save_page_content(page_name, data)
    except Exception as e:
        logger.error(f"Failed to persist page '{page_name}' content: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to persist page '{page_name}' content: {e}",
        )
    logger.info(f"Admin published updated content for page '{page_name}'")
    return saved


# --- Products CRUD ---

@router.get(
    "/products",
    dependencies=[Depends(get_current_admin)],
)
async def list_admin_products():
    """List all products including drafts for admin editing."""
    return get_all_products(published_only=False)


@router.post(
    "/products",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(get_current_admin)],
)
async def create_admin_product(data: dict):
    """Create a new product."""
    created = save_product(data)
    logger.info(f"Admin created product: {created.get('name')}")
    return created


@router.put(
    "/products/{product_id}",
    dependencies=[Depends(get_current_admin)],
)
async def update_admin_product(product_id: str, data: dict):
    """Update an existing product."""
    data["id"] = product_id
    updated = save_product(data)
    logger.info(f"Admin updated product: {product_id}")
    return updated


@router.delete(
    "/products/{product_id}",
    dependencies=[Depends(get_current_admin)],
)
async def delete_admin_product(product_id: str):
    """Delete a product by ID."""
    success = delete_product(product_id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    logger.info(f"Admin deleted product: {product_id}")
    return {"message": "Product deleted successfully", "id": product_id}


# --- Job Openings CRUD ---

@router.post(
    "/job-openings",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(get_current_admin)],
)
async def create_admin_job_opening(data: dict):
    """Create a new job opening."""
    created = save_job(data)
    logger.info(f"Admin created job opening: {created.get('title')}")
    return created


@router.put(
    "/job-openings/{job_id}",
    dependencies=[Depends(get_current_admin)],
)
async def update_admin_job_opening(job_id: str, data: dict):
    """Update an existing job opening."""
    data["id"] = job_id
    updated = save_job(data)
    logger.info(f"Admin updated job opening: {job_id}")
    return updated


@router.delete(
    "/job-openings/{job_id}",
    dependencies=[Depends(get_current_admin)],
)
async def delete_admin_job_opening(job_id: str):
    """Delete a job opening by ID."""
    success = delete_job(job_id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job opening not found")
    logger.info(f"Admin deleted job opening: {job_id}")
    return {"message": "Job opening deleted successfully", "id": job_id}


