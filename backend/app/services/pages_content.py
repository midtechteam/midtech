import json
import time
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
_PAGE_TIMESTAMPS: dict[str, float] = {}
CACHE_TTL_SECONDS = 5.0


def _get_page_file(page_name: str) -> Path:
    return DATA_DIR / f"{page_name}_content.json"


def _fetch_from_supabase(page_name: str) -> Optional[dict]:
    """Fetch page content from Supabase, checking homepage_content (page_ prefix) and pages_content table."""
    expected_keys = {
        "about": "header",
        "products": "products",
        "services": "services",
        "careers": "header",
        "contact": "header",
        "settings": "social_links",
        "section-styles": "styles",
    }
    required_key = expected_keys.get(page_name)
    try:
        supabase = get_supabase_client()
        # 1. Primary: Load from homepage_content table with page_ prefix (production active table)
        res_alt = supabase.table("homepage_content").select("*").eq("id", f"page_{page_name}").single().execute()
        if res_alt.is_success and res_alt.data and "content" in res_alt.data and isinstance(res_alt.data["content"], dict):
            content = res_alt.data["content"]
            if not required_key or (required_key in content and content[required_key]):
                return content

        # 2. Secondary: Try dedicated pages_content table if present
        res = supabase.table("pages_content").select("*").eq("id", page_name).single().execute()
        if res.is_success and res.data and "content" in res.data and isinstance(res.data["content"], dict):
            content = res.data["content"]
            if not required_key or (required_key in content and content[required_key]):
                return content
    except Exception as e:
        logger.debug(f"Supabase page content lookup omitted for {page_name}: {e}")
    return None


def _persist_to_supabase(page_name: str, data: dict) -> bool:
    """Persist page content to Supabase, writing to homepage_content (page_ prefix) and pages_content table."""
    persisted = False
    try:
        supabase = get_supabase_client()
        now_ts = data.get("updated_at") or datetime.now(timezone.utc).isoformat()
        data["updated_at"] = now_ts
        # 1. Primary: Save to homepage_content table with page_ prefix (active schema)
        payload_alt = {"id": f"page_{page_name}", "content": data, "updated_at": now_ts}
        res_alt = supabase.table("homepage_content").upsert(payload_alt, on_conflict="id").execute()
        if res_alt.is_success:
            logger.info(f"Page '{page_name}' content persisted to Supabase homepage_content (as page_{page_name})")
            persisted = True
        else:
            logger.warning(f"Supabase homepage_content write returned {res_alt.status_code}: {res_alt.raw_text}")

        # 2. Also try pages_content table if available
        try:
            payload = {"id": page_name, "content": data, "updated_at": now_ts}
            res = supabase.table("pages_content").upsert(payload, on_conflict="id").execute()
            if res.is_success:
                logger.info(f"Page '{page_name}' content also persisted to Supabase pages_content")
                persisted = True
        except Exception:
            pass
    except Exception as e:
        logger.error(f"Supabase persistence error for {page_name}: {e}")
    return persisted


def get_page_content(page_name: str, bypass_cache: bool = False) -> dict:
    """Retrieve content for a specific page with Supabase -> File -> Default hierarchy."""
    now = time.time()
    if page_name in _PAGE_CACHES and not bypass_cache and (now - _PAGE_TIMESTAMPS.get(page_name, 0.0) < CACHE_TTL_SECONDS):
        return _PAGE_CACHES[page_name]

    # 1. Primary: Load from Supabase production database
    db_content = _fetch_from_supabase(page_name)
    if db_content:
        _PAGE_CACHES[page_name] = db_content
        _PAGE_TIMESTAMPS[page_name] = now
        _save_to_file(page_name, db_content)
        return db_content

    # 2. Secondary: Load from local persistent storage file
    page_file = _get_page_file(page_name)
    if page_file.exists():
        try:
            with open(page_file, "r", encoding="utf-8") as f:
                data = json.load(f)
                _PAGE_CACHES[page_name] = data
                _PAGE_TIMESTAMPS[page_name] = now
                return data
        except Exception as e:
            logger.warning(f"Failed to read local {page_name} content file: {e}")

    # 3. Default fallback
    if page_name in _PAGE_CACHES:
        return _PAGE_CACHES[page_name]

    default_data = deepcopy(DEFAULT_PAGES.get(page_name, {}))
    _PAGE_CACHES[page_name] = default_data
    _PAGE_TIMESTAMPS[page_name] = now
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


def save_page_content(page_name: str, data: dict, sync_homepage: bool = True) -> dict:
    """Save updated page content to cache, file, and database."""
    from ..core.config import get_settings
    data["updated_at"] = datetime.now(timezone.utc).isoformat()
    _PAGE_CACHES[page_name] = data
    _PAGE_TIMESTAMPS[page_name] = time.time()
    _save_to_file(page_name, data)
    persisted = _persist_to_supabase(page_name, data)
    settings = get_settings()
    if settings.SUPABASE_URL and (settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_ANON_KEY):
        if not persisted:
            raise RuntimeError(f"Database persistence failed for page '{page_name}'")

    # Synchronize hero background image with homepage_content if section-styles changed
    if sync_homepage and page_name == "section-styles":
        try:
            styles_dict = data.get("styles") or {}
            hero_bg = styles_dict.get("home", {}).get("hero", {}).get("background", {}).get("image_url")
            if hero_bg:
                from .homepage_content import get_homepage_content, save_homepage_content
                from ..schemas.homepage import HomePageContentSchema
                hp = get_homepage_content(bypass_cache=True)
                if hp.get("hero", {}).get("background_image") != hero_bg:
                    hp_copy = deepcopy(hp)
                    hp_copy["hero"]["background_image"] = hero_bg
                    save_homepage_content(HomePageContentSchema(**hp_copy), sync_styles=False)
                    logger.info(f"Synchronized section-styles hero background to homepage_content: {hero_bg}")
        except Exception as e:
            logger.warning(f"Could not synchronize section-styles hero background to homepage: {e}")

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

    # Also delete from standalone Supabase table if it exists
    try:
        supabase = get_supabase_client()
        supabase.table("job_openings").delete().eq("id", job_id).execute()
    except Exception:
        pass

    return True
