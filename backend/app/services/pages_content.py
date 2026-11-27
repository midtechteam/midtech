import json
import uuid
from copy import deepcopy
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

from ..schemas.pages import (
    AboutPageContent,
    ProductsPageContent,
    ServicesPageContent,
    CareersPageContent,
    ContactPageContent,
    WebsiteSettingsContent,
    SectionStylesContent,
    ProductItem,
    JobOpeningItem,
)
from ..database import get_supabase_client
from ..core.logging import logger

DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data" / "pages"

DEFAULT_PAGES: dict[str, dict] = {
    "about": AboutPageContent().model_dump(),
    "products": ProductsPageContent().model_dump(),
    "services": ServicesPageContent().model_dump(),
    "careers": CareersPageContent().model_dump(),
    "contact": ContactPageContent().model_dump(),
    "settings": WebsiteSettingsContent().model_dump(),
    "section-styles": SectionStylesContent().model_dump(),
}

_PAGE_CACHES: dict[str, dict] = {}


def _get_page_file(page_name: str) -> Path:
    return DATA_DIR / f"{page_name}_content.json"


def get_page_content(page_name: str) -> dict:
    """Retrieve content for a specific page with cache -> file -> fallback -> default hierarchy."""
    if page_name in _PAGE_CACHES:
        return _PAGE_CACHES[page_name]

    page_file = _get_page_file(page_name)
    if page_file.exists():
        try:
            with open(page_file, "r", encoding="utf-8") as f:
                data = json.load(f)
                _PAGE_CACHES[page_name] = data
                return data
        except Exception as e:
            logger.warning(f"Failed to read local {page_name} content file: {e}")

    # Fallback to Supabase if configured
    try:
        supabase = get_supabase_client()
        res = supabase.table("pages_content").select("*").eq("id", page_name).single().execute()
        if res.is_success and res.data and "content" in res.data:
            content = res.data["content"]
            _PAGE_CACHES[page_name] = content
            _save_to_file(page_name, content)
            return content
    except Exception as e:
        logger.debug(f"Supabase pages_content lookup omitted for {page_name}: {e}")

    # Fallback to default schema
    default_data = deepcopy(DEFAULT_PAGES.get(page_name, {}))
    _PAGE_CACHES[page_name] = default_data
    _save_to_file(page_name, default_data)
    return default_data


def _save_to_file(page_name: str, data: dict) -> None:
    """Atomically persist content dictionary to disk."""
    try:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        target_file = _get_page_file(page_name)
        temp_file = target_file.with_suffix(".tmp")
        with open(temp_file, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        temp_file.replace(target_file)
    except Exception as e:
        logger.error(f"Error persisting {page_name} content to file: {e}")


def save_page_content(page_name: str, data: dict) -> dict:
    """Save updated page content to cache, file, and database."""
    data["updated_at"] = datetime.now(timezone.utc).isoformat()
    _PAGE_CACHES[page_name] = data
    _save_to_file(page_name, data)

    try:
        supabase = get_supabase_client()
        supabase.table("pages_content").upsert(
            {"id": page_name, "content": data, "updated_at": data["updated_at"]}
        ).execute()
    except Exception as e:
        logger.debug(f"Supabase upsert omitted for {page_name}: {e}")

    return data


# --- Products Specific CRUD ---

def get_all_products(published_only: bool = False) -> list[dict]:
    content = get_page_content("products")
    products = content.get("products", [])
    if published_only:
        return [p for p in products if p.get("is_published", True)]
    return products


def get_product_by_slug(slug: str) -> Optional[dict]:
    products = get_all_products(published_only=False)
    for p in products:
        if p.get("slug") == slug:
            return p
    return None


def save_product(product_data: dict) -> dict:
    content = get_page_content("products")
    products = content.get("products", [])

    if not product_data.get("id"):
        product_data["id"] = f"prod-{uuid.uuid4().hex[:8]}"

    existing_index = next((i for i, p in enumerate(products) if p["id"] == product_data["id"]), -1)
    if existing_index >= 0:
        products[existing_index] = product_data
    else:
        products.append(product_data)

    content["products"] = products
    save_page_content("products", content)
    return product_data


def delete_product(product_id: str) -> bool:
    content = get_page_content("products")
    products = content.get("products", [])
    filtered = [p for p in products if p["id"] != product_id]
    if len(filtered) == len(products):
        return False
    content["products"] = filtered
    save_page_content("products", content)
    return True


# --- Careers / Jobs Specific CRUD ---

def get_all_jobs(published_only: bool = False) -> list[dict]:
    content = get_page_content("careers")
    jobs = content.get("job_openings", [])
    if published_only:
        return [j for j in jobs if j.get("is_published", True)]
    return jobs


def get_job_by_slug(slug: str) -> Optional[dict]:
    jobs = get_all_jobs(published_only=False)
    for j in jobs:
        if j.get("slug") == slug:
            return j
    return None


def save_job(job_data: dict) -> dict:
    content = get_page_content("careers")
    jobs = content.get("job_openings", [])
    now_iso = datetime.now(timezone.utc).isoformat()

    if not job_data.get("id"):
        job_data["id"] = str(uuid.uuid4())
        job_data["created_at"] = now_iso
    job_data["updated_at"] = now_iso

    existing_index = next((i for i, j in enumerate(jobs) if j["id"] == job_data["id"]), -1)
    if existing_index >= 0:
        if not job_data.get("created_at"):
            job_data["created_at"] = jobs[existing_index].get("created_at", now_iso)
        jobs[existing_index] = job_data
    else:
        jobs.append(job_data)

    content["job_openings"] = jobs
    save_page_content("careers", content)
    return job_data


def delete_job(job_id: str) -> bool:
    content = get_page_content("careers")
    jobs = content.get("job_openings", [])
    filtered = [j for j in jobs if j["id"] != job_id]
    if len(filtered) == len(jobs):
        return False
    content["job_openings"] = filtered
    save_page_content("careers", content)
    return True
