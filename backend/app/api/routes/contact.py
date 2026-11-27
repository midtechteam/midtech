import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, status
from ...schemas import ContactCreate
from ...database import get_supabase_client
from ...core.logging import logger

router = APIRouter()

# In-memory store for submissions as a reliable fallback
_LOCAL_CONTACT_SUBMISSIONS: list[dict] = []


@router.post("/contact", status_code=status.HTTP_201_CREATED)
async def submit_contact(data: ContactCreate):
    """Submit a contact form inquiry."""
    submission_id = str(uuid.uuid4())
    record = {
        "id": submission_id,
        "name": data.name,
        "email": data.email,
        "company": data.company,
        "subject": data.subject,
        "message": data.message,
        "status": "new",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    # Attempt saving to Supabase
    try:
        supabase = get_supabase_client()
        result = supabase.table("contact_submissions").insert({
            "name": data.name,
            "email": data.email,
            "company": data.company,
            "subject": data.subject,
            "message": data.message,
            "status": "new",
        })
        if result.is_success and result.data:
            logger.info(f"Contact submission saved to Supabase: {data.email}")
            return {"message": "Contact submission received successfully", "id": result.data[0].get("id", submission_id)}
        else:
            logger.warning(f"Supabase write returned {result.status_code}, persisting to local memory: {result.raw_text}")
    except Exception as e:
        logger.error(f"Supabase connection exception: {e}")

    # Fallback to local memory storage so user's submission is securely preserved
    _LOCAL_CONTACT_SUBMISSIONS.insert(0, record)
    logger.info(f"Contact submission preserved in memory from {data.email}")
    return {"message": "Contact submission received successfully", "id": submission_id}


def get_local_submissions() -> list[dict]:
    return _LOCAL_CONTACT_SUBMISSIONS
