import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.config import get_settings
from io import BytesIO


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


def test_public_homepage_endpoint(client):
    res = client.get("/api/v1/homepage")
    assert res.status_code == 200
    data = res.json()
    assert "hero" in data
    assert "showcase" in data
    assert "capabilities" in data
    assert "community" in data
    assert data["hero"]["eyebrow"] == "A HYBRID COMPANY"
    assert len(data["showcase"]["cards"]) == 3
    assert len(data["capabilities"]["features"]) == 8


def test_admin_homepage_security(client):
    # Unauthenticated GET
    res = client.get("/api/v1/admin/homepage")
    assert res.status_code in (401, 403)

    # Unauthenticated PUT
    res = client.put("/api/v1/admin/homepage", json={})
    assert res.status_code in (401, 403)

    # Unauthenticated Reset
    res = client.post("/api/v1/admin/homepage/reset")
    assert res.status_code in (401, 403)


def test_admin_homepage_lifecycle(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}

    # 1. Fetch current content
    res = client.get("/api/v1/admin/homepage", headers=headers)
    assert res.status_code == 200
    content = res.json()
    original_headline = content["hero"]["headline_line1"]
    test_headline = f"{original_headline} (Verified)"

    try:
        # 2. Update hero headline
        content["hero"]["headline_line1"] = test_headline
        put_res = client.put("/api/v1/admin/homepage", headers=headers, json=content)
        assert put_res.status_code == 200
        assert put_res.json()["hero"]["headline_line1"] == test_headline

        # 3. Verify public endpoint reflects change
        public_res = client.get("/api/v1/homepage")
        assert public_res.status_code == 200
        assert public_res.json()["hero"]["headline_line1"] == test_headline
    finally:
        # 4. Restore original content so production database is never modified or reset by tests
        content["hero"]["headline_line1"] = original_headline
        client.put("/api/v1/admin/homepage", headers=headers, json=content)


def test_admin_homepage_reset(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    res = client.get("/api/v1/admin/homepage", headers=headers)
    assert res.status_code == 200
    original_content = res.json()

    try:
        reset_res = client.post("/api/v1/admin/homepage/reset", headers=headers)
        assert reset_res.status_code == 200
        assert reset_res.json()["hero"]["eyebrow"] == "A HYBRID COMPANY"
    finally:
        # Always restore original content after testing reset
        client.put("/api/v1/admin/homepage", headers=headers, json=original_content)


def test_admin_upload_image_validation(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}

    # Invalid extension rejected
    bad_file = ("script.exe", b"not-an-image", "application/octet-stream")
    res = client.post(
        "/api/v1/admin/upload-image",
        headers=headers,
        files={"file": bad_file},
    )
    assert res.status_code == 400

    # Valid PNG accepted
    png_header = b"\x89PNG\r\n\x1a\n" + b"\x00" * 50
    good_file = ("custom-hero.png", png_header, "image/png")
    upload_res = client.post(
        "/api/v1/admin/upload-image",
        headers=headers,
        files={"file": good_file},
    )
    assert upload_res.status_code == 200
    data = upload_res.json()
    assert "url" in data
    assert data["url"].startswith("/uploads/") or "uploads/" in data["url"]
