import pytest
from unittest.mock import patch
from copy import deepcopy
from app.services.pages_content import (
    get_page_content,
    save_page_content,
    delete_job,
    get_all_jobs,
    get_job_by_slug,
    save_job,
)


@pytest.fixture(autouse=True)
def mock_supabase(monkeypatch):
    from app.database import SupabaseQueryResult, SupabaseTableQuery
    monkeypatch.setattr(SupabaseTableQuery, "execute", lambda self: SupabaseQueryResult(status_code=200, data=[]))
    monkeypatch.setattr("app.services.pages_content._persist_to_supabase", lambda name, data: True)
    monkeypatch.setattr("app.services.pages_content._fetch_from_supabase", lambda name: None)


def test_job_draft_and_deletion_flow():
    original_content = deepcopy(get_page_content("careers", bypass_cache=True))

    try:
        # 1. Setup sample careers content with 2 jobs
        test_careers = deepcopy(original_content)
        test_careers["job_openings"] = [
            {
                "id": "test-job-1",
                "title": "Job One",
                "slug": "job-one",
                "department": "Engineering",
                "location": "Remote",
                "employment_type": "Full-time",
                "description": "Job one description",
                "requirements": ["Python"],
                "is_published": True,
            },
            {
                "id": "test-job-2",
                "title": "Job Two",
                "slug": "job-two",
                "department": "Design",
                "location": "Bengaluru",
                "employment_type": "Full-time",
                "description": "Job two description",
                "requirements": ["Figma"],
                "is_published": False,  # Draft
            }
        ]
        save_page_content("careers", test_careers)

        # 2. Test get_all_jobs published_only=True
        published_jobs = get_all_jobs(published_only=True)
        assert len(published_jobs) == 1
        assert published_jobs[0]["id"] == "test-job-1"

        all_jobs = get_all_jobs(published_only=False)
        assert len(all_jobs) == 2

        # 3. Test slug lookup for draft job
        draft_job = get_job_by_slug("job-two")
        assert draft_job is not None
        assert draft_job["is_published"] is False

        # 4. Test delete_job
        delete_success = delete_job("test-job-1")
        assert delete_success is True

        # 5. After deleting job-1, only job-2 (draft) remains
        published_after_delete = get_all_jobs(published_only=True)
        assert published_after_delete == []

        remaining_all = get_all_jobs(published_only=False)
        assert len(remaining_all) == 1
        assert remaining_all[0]["id"] == "test-job-2"

        # 6. Delete job-2 as well
        delete_job("test-job-2")
        assert get_all_jobs(published_only=True) == []
        assert get_all_jobs(published_only=False) == []

        # 7. Test save_job with draft toggle
        new_job = {
            "id": "test-job-3",
            "title": "Job Three",
            "slug": "job-three",
            "department": "Marketing",
            "location": "Remote",
            "employment_type": "Full-time",
            "description": "Job three description",
            "requirements": ["SEO"],
            "is_published": False,
        }
        save_job(new_job)

        # Confirm saved as draft
        reloaded = get_job_by_slug("job-three")
        assert reloaded is not None
        assert reloaded["is_published"] is False
        assert len(get_all_jobs(published_only=True)) == 0

        # Toggle to published
        new_job["is_published"] = True
        save_job(new_job)
        reloaded_published = get_job_by_slug("job-three")
        assert reloaded_published["is_published"] is True
        assert len(get_all_jobs(published_only=True)) == 1

    finally:
        save_page_content("careers", original_content)
