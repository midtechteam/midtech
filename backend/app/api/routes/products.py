from fastapi import APIRouter, HTTPException, status
from ...schemas import ProductResponse
from ...database import get_supabase_client
from ...core.logging import logger
from ...services.pages_content import get_all_products, get_product_by_slug

router = APIRouter()


@router.get("/products", response_model=list[ProductResponse])
async def list_products():
    """List all published products."""
    # Try persistent pages content first
    products = get_all_products(published_only=True)
    if products:
        return products

    # Try database
    try:
        supabase = get_supabase_client()
        result = supabase.table("products").select("*").eq("is_published", True).execute()
        if result.data:
            return result.data
    except Exception as e:
        logger.warning(f"Could not load products from DB: {e}")

    return []


@router.get("/products/{slug}", response_model=ProductResponse)
async def get_product(slug: str):
    """Get a single product by slug."""
    product = get_product_by_slug(slug)
    if product and product.get("is_published", True):
        return product

    try:
        supabase = get_supabase_client()
        result = supabase.table("products").select("*").eq("slug", slug).eq("is_published", True).execute()
        if result.data:
            return result.data[0]
    except Exception:
        pass

    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
