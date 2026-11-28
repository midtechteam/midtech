from fastapi import APIRouter, HTTPException, Response, status
from ...services.pages_content import get_page_content

router = APIRouter(prefix="/pages")

ALLOWED_PAGES = {"about", "products", "services", "careers", "contact", "settings", "section-styles"}


@router.get("/{page_name}")
async def get_public_page_content(page_name: str, response: Response):
    """Retrieve public content for a given page."""
    if page_name not in ALLOWED_PAGES:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Page '{page_name}' not found. Allowed: {list(ALLOWED_PAGES)}",
        )
    response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    return get_page_content(page_name)
