import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Response, status
from ...schemas import JobOpeningResponse, JobApplicationCreate
from ...database import get_supabase_client
from ...core.logging import logger

from ...services.pages_content import get_all_jobs, get_job_by_slug, get_page_content

router = APIRouter()

# Verified initial positions for MID Technology
DEFAULT_CAREERS: list[dict] = [
    {
        "id": "c1a8d052-7bfb-4c12-9c42-2d1e57c6b901",
        "title": "Senior Full-Stack Engineer",
        "slug": "senior-full-stack-engineer",
        "department": "Engineering",
        "location": "Bengaluru, India (Hybrid)",
        "employment_type": "Full-time",
        "description": (
            "We are looking for a Senior Full-Stack Engineer to lead development of core platform features "
            "for MID Technology and TripO. You will architect and build scalable web and mobile applications, "
            "collaborate with product designers, and optimize system performance."
        ),
        "requirements": [
            "4+ years experience with React, TypeScript, and modern frontend tooling",
            "Strong backend development skills with Python (FastAPI/Django) or Node.js",
            "Experience with PostgreSQL, Supabase, and cloud architectures",
            "Passion for building consumer-facing product experiences",
            "Excellent communication and collaboration skills",
        ],
        "is_published": True,
        "created_at": "2026-01-15T10:00:00Z",
        "updated_at": "2026-01-15T10:00:00Z",
    },
    {
        "id": "c1a8d052-7bfb-4c12-9c42-2d1e57c6b902",
        "title": "Product Designer (UI/UX)",
        "slug": "product-designer-ui-ux",
        "department": "Design",
        "location": "Bengaluru, India (Hybrid)",
        "employment_type": "Full-time",
        "description": (
            "Join our design team to craft intuitive, delightful interfaces for MID Technology digital platforms. "
            "You will define user journeys, create high-fidelity design systems, and partner closely with engineers "
            "to bring products from concept to launch."
        ),
        "requirements": [
            "3+ years experience designing web and mobile applications",
            "Proficiency in Figma, prototyping, and modern design systems",
            "Strong portfolio demonstrating user-centric problem solving",
            "Experience working directly with frontend development teams",
        ],
        "is_published": True,
        "created_at": "2026-01-20T10:00:00Z",
        "updated_at": "2026-01-20T10:00:00Z",
    },
]

_LOCAL_APPLICATIONS: list[dict] = []


@router.get("/careers", response_model=list[JobOpeningResponse])
async def list_careers(response: Response):
    """List all published job openings."""
    response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    
    # 1. Primary source: pages_content system for "careers"
    careers_content = get_page_content("careers")
    if careers_content and "job_openings" in careers_content:
        all_jobs = careers_content.get("job_openings", [])
        # When careers content is initialized/configured, return only published jobs
        # (even if empty, which correctly reflects that all jobs are in draft or deleted)
        return [j for j in all_jobs if j.get("is_published", True)]

    # 2. Secondary fallback: standalone database table
    try:
        supabase = get_supabase_client()
        result = supabase.table("job_openings").select("*").eq("is_published", True).order("created_at", desc=True).execute()
        if result.is_success and result.data:
            return result.data
    except Exception as e:
        logger.warning(f"Could not load careers from DB, using fallback: {e}")

    return DEFAULT_CAREERS


@router.get("/careers/{slug}", response_model=JobOpeningResponse)
async def get_career(slug: str, response: Response):
    """Get a single job opening by slug."""
    response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    job = get_job_by_slug(slug)
    if job:
        # If the job is explicitly marked as draft, do not expose it publicly
        if not job.get("is_published", True):
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job opening not found.")
        return job

    try:
        supabase = get_supabase_client()
        result = supabase.table("job_openings").select("*").eq("slug", slug).eq("is_published", True).single().execute()
        if result.is_success and result.data:
            return result.data
    except Exception:
        pass

    # Only fall back to DEFAULT_CAREERS if careers page content has never been customized
    careers_content = get_page_content("careers")
    if not careers_content or "job_openings" not in careers_content:
        for default_job in DEFAULT_CAREERS:
            if default_job["slug"] == slug:
                return default_job

    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job opening not found.")


@router.post("/careers/{slug}/applications", status_code=status.HTTP_201_CREATED)
async def apply_for_job(slug: str, data: JobApplicationCreate):
    """Submit a job application."""
    # Verify job exists
    target_job = get_job_by_slug(slug) or next((j for j in DEFAULT_CAREERS if j["slug"] == slug), None)
    if not target_job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job opening not found")

    app_id = str(uuid.uuid4())
    record = {
        "id": app_id,
        "job_opening_id": target_job["id"],
        "job_title": target_job["title"],
        "applicant_name": data.applicant_name,
        "email": data.email,
        "phone": data.phone,
        "cover_letter": data.cover_letter,
        "status": "new",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    try:
        supabase = get_supabase_client()
        result = supabase.table("job_applications").insert({
            "job_opening_id": target_job["id"],
            "applicant_name": data.applicant_name,
            "email": data.email,
            "phone": data.phone,
            "cover_letter": data.cover_letter,
            "status": "new",
        })
        if result.is_success and result.data:
            logger.info(f"Job application saved to Supabase: {data.email}")
            return {"message": "Application submitted successfully", "id": result.data[0].get("id", app_id)}
    except Exception as e:
        logger.error(f"Supabase connection exception: {e}")

    # Fallback storage
    _LOCAL_APPLICATIONS.insert(0, record)
    logger.info(f"Job application preserved locally from {data.email} for {target_job['title']}")
    return {"message": "Application submitted successfully", "id": app_id}


def get_local_applications() -> list[dict]:
    return _LOCAL_APPLICATIONS
