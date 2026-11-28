import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.config import get_settings
from app.services.pages_content import get_page_content, save_page_content


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture
def admin_token(client):
    settings = get_settings()
    res = client.post(
        "/api/v1/admin/login",
        json={"email": settings.ADMIN_EMAIL, "password": settings.ADMIN_PASSWORD},
    )
    assert res.status_code == 200
    return res.json()["access_token"]


def test_public_pages_cache_control_headers(client):
    """Verify public content endpoints return Cache-Control: no-cache to avoid stale CDN caching."""
    for route in [
        "/api/v1/homepage",
        "/api/v1/pages/about",
        "/api/v1/pages/products",
        "/api/v1/pages/section-styles",
        "/api/v1/products",
        "/api/v1/careers",
    ]:
        res = client.get(route)
        assert res.status_code == 200
        cc = res.headers.get("Cache-Control", "")
        assert "no-cache" in cc
        assert "no-store" in cc


def test_admin_cache_control_headers(client, admin_token):
    """Verify admin endpoints return Cache-Control: no-cache to prevent stale dashboard editing."""
    headers = {"Authorization": f"Bearer {admin_token}"}
    for route in ["/api/v1/admin/homepage", "/api/v1/admin/pages/about", "/api/v1/admin/pages/products"]:
        res = client.get(route, headers=headers)
        assert res.status_code == 200
        cc = res.headers.get("Cache-Control", "")
        assert "no-cache" in cc
        assert "no-store" in cc


def test_admin_pages_content_lifecycle(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}

    # 1. Fetch current about page
    res = client.get("/api/v1/pages/about")
    assert res.status_code == 200
    about_data = res.json()

    original_title = about_data["header"]["title"]
    test_title = f"{original_title} (Verified)"

    try:
        # 2. Update about page title
        about_data["header"]["title"] = test_title
        put_res = client.put(
            "/api/v1/admin/pages/about",
            headers=headers,
            json=about_data,
        )
        assert put_res.status_code == 200
        assert put_res.json()["header"]["title"] == test_title

        # 3. Verify public endpoint reflects change immediately
        public_res = client.get("/api/v1/pages/about")
        assert public_res.status_code == 200
        assert public_res.json()["header"]["title"] == test_title
    finally:
        # 4. Restore original title
        about_data["header"]["title"] = original_title
        client.put(
            "/api/v1/admin/pages/about",
            headers=headers,
            json=about_data,
        )


def test_section_styles_persistence(client, admin_token):
    from copy import deepcopy
    headers = {"Authorization": f"Bearer {admin_token}"}

    res = client.get("/api/v1/pages/section-styles")
    assert res.status_code == 200
    styles_data = res.json()

    test_color = "#0153BF"
    payload = deepcopy(styles_data)
    payload.setdefault("styles", {}).setdefault("home", {}).setdefault("hero", {}).setdefault("background", {})["color"] = test_color

    try:
        put_res = client.put(
            "/api/v1/admin/pages/section-styles",
            headers=headers,
            json=payload,
        )
        assert put_res.status_code == 200

        public_res = client.get("/api/v1/pages/section-styles")
        assert public_res.status_code == 200
        data = public_res.json()
        assert data["styles"]["home"]["hero"]["background"]["color"] == test_color
    finally:
        # Always restore original section styles so production data is preserved
        client.put(
            "/api/v1/admin/pages/section-styles",
            headers=headers,
            json=styles_data,
        )
