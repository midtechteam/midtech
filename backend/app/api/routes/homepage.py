from fastapi import APIRouter, Response
from ...services.homepage_content import get_homepage_content
from ...schemas.homepage import HomePageContentSchema

router = APIRouter()


@router.get("/homepage", response_model=HomePageContentSchema)
async def get_public_homepage(response: Response):
    """Retrieve the current published home page content."""
    response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    return get_homepage_content()
