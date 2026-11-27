from fastapi import APIRouter
from ...services.homepage_content import get_homepage_content
from ...schemas.homepage import HomePageContentSchema

router = APIRouter()


@router.get("/homepage", response_model=HomePageContentSchema)
async def get_public_homepage():
    """Retrieve the current published home page content."""
    return get_homepage_content()
