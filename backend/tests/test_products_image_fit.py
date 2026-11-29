import pytest
from app.services.pages_content import get_page_content, save_page_content, _get_page_file
from app.schemas.pages import ProductItem, ProductsPageContent
from copy import deepcopy


@pytest.fixture(autouse=True)
def mock_supabase(monkeypatch):
    from app.database import SupabaseQueryResult, SupabaseTableQuery
    monkeypatch.setattr(SupabaseTableQuery, "execute", lambda self: SupabaseQueryResult(status_code=200, data=[]))
    monkeypatch.setattr("app.services.pages_content._persist_to_supabase", lambda name, data: True)
    monkeypatch.setattr("app.services.pages_content._fetch_from_supabase", lambda name: None)


def test_product_image_fit_default():
    p = ProductItem(
        id="test-1",
        name="Test Product",
        slug="test-prod",
        tagline="Test Tagline",
        description="Test Description",
    )
    assert p.image_fit == "contain"


def test_product_image_fit_explicit_values():
    for mode in ["cover", "contain", "fill", "original"]:
        p = ProductItem(
            id=f"test-{mode}",
            name="Test",
            slug="test",
            tagline="Tag",
            description="Desc",
            image_fit=mode,
        )
        assert p.image_fit == mode


def test_product_image_fit_invalid_fallback():
    p = ProductItem(
        id="test-invalid",
        name="Test",
        slug="test",
        tagline="Tag",
        description="Desc",
        image_fit="invalid-mode",
    )
    assert p.image_fit == "contain"


def test_products_page_persistence_each_mode(monkeypatch):
    # Mock _persist_to_supabase to succeed without network
    monkeypatch.setattr("app.services.pages_content._persist_to_supabase", lambda name, data: True)
    monkeypatch.setattr("app.services.pages_content._fetch_from_supabase", lambda name: None)

    original_content = deepcopy(get_page_content("products", bypass_cache=True))

    try:
        for mode in ["cover", "contain", "fill", "original"]:
            content = deepcopy(original_content)
            assert len(content["products"]) > 0
            content["products"][0]["image_fit"] = mode

            # Save content
            saved = save_page_content("products", content)
            assert saved["products"][0]["image_fit"] == mode

            # Re-read bypassing in-memory cache to ensure disk file persistence
            reloaded = get_page_content("products", bypass_cache=True)
            assert reloaded["products"][0]["image_fit"] == mode
            assert reloaded["products"][0]["name"] == original_content["products"][0]["name"]
            assert reloaded["products"][0]["image_url"] == original_content["products"][0]["image_url"]
    finally:
        # Restore original content
        save_page_content("products", original_content)


def test_save_product_crud_and_slug_lookup(monkeypatch):
    from app.services.pages_content import save_product, get_all_products, get_product_by_slug

    monkeypatch.setattr("app.services.pages_content._persist_to_supabase", lambda name, data: True)
    monkeypatch.setattr("app.services.pages_content._fetch_from_supabase", lambda name: None)

    original_content = deepcopy(get_page_content("products", bypass_cache=True))

    try:
        for mode in ["cover", "contain", "fill", "original"]:
            product_data = deepcopy(original_content["products"][0])
            product_data["image_fit"] = mode
            saved_prod = save_product(product_data)
            assert saved_prod["image_fit"] == mode

            # Verify in get_all_products
            all_prods = get_all_products(published_only=False)
            matched = next(p for p in all_prods if p["id"] == product_data["id"])
            assert matched["image_fit"] == mode

            # Verify in get_product_by_slug
            by_slug = get_job = get_product_by_slug(product_data["slug"])
            assert by_slug is not None
            assert by_slug["image_fit"] == mode
    finally:
        save_page_content("products", original_content)


def test_existing_product_without_image_fit_defaults_to_contain():
    # Simulate an existing database record without image_fit field
    raw_data = {
        "id": "tripo-001",
        "name": "TripO",
        "slug": "tripo",
        "tagline": "Travel, Redefined.",
        "description": "Innovative travel platform",
        "features": ["Feature 1"],
        "url": "https://tripoapp.in/",
        "image_url": "https://example.com/image.png",
        "is_published": True,
    }
    item = ProductItem.model_validate(raw_data)
    assert item.image_fit == "contain"
    dumped = item.model_dump()
    assert dumped["image_fit"] == "contain"


