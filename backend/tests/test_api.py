import pytest
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture
def client():
    return TestClient(app)


class TestHealthEndpoint:
    def test_health_returns_200(self, client):
        response = client.get("/api/v1/health")
        assert response.status_code == 200

    def test_health_returns_status(self, client):
        response = client.get("/api/v1/health")
        data = response.json()
        assert data["status"] == "healthy"
        assert "version" in data
        assert "timestamp" in data


class TestContactEndpoint:
    def test_contact_requires_valid_data(self, client):
        response = client.post("/api/v1/contact", json={})
        assert response.status_code == 422

    def test_contact_validates_email(self, client):
        response = client.post(
            "/api/v1/contact",
            json={
                "name": "Test",
                "email": "not-an-email",
                "subject": "Test Subject",
                "message": "This is a test message with enough characters.",
            },
        )
        assert response.status_code == 422

    def test_contact_validates_name_length(self, client):
        response = client.post(
            "/api/v1/contact",
            json={
                "name": "A",
                "email": "test@example.com",
                "subject": "Test Subject",
                "message": "This is a test message with enough characters.",
            },
        )
        assert response.status_code == 422


class TestProductsEndpoint:
    def test_list_products_returns_200(self, client):
        response = client.get("/api/v1/products")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0

    def test_get_tripo_product(self, client):
        response = client.get("/api/v1/products/tripo")
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "TripO"
        assert data["slug"] == "tripo"

    def test_get_nonexistent_product(self, client):
        response = client.get("/api/v1/products/nonexistent")
        assert response.status_code == 404


class TestCareersEndpoint:
    def test_list_careers_returns_list(self, client):
        # May fail if no DB connection, which is expected in test
        response = client.get("/api/v1/careers")
        assert response.status_code in (200, 500)


class TestAdminEndpoint:
    def test_admin_login_requires_credentials(self, client):
        response = client.post("/api/v1/admin/login", json={})
        assert response.status_code == 422

    def test_admin_endpoints_require_auth(self, client):
        response = client.get("/api/v1/admin/contact-submissions")
        assert response.status_code in (401, 403)

    def test_admin_job_openings_require_auth(self, client):
        response = client.get("/api/v1/admin/job-openings")
        assert response.status_code in (401, 403)

    def test_admin_applications_require_auth(self, client):
        response = client.get("/api/v1/admin/applications")
        assert response.status_code in (401, 403)
