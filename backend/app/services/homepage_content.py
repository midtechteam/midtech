import json
import os
import time
from copy import deepcopy
from datetime import datetime, timezone
from pathlib import Path
from ..schemas.homepage import HomePageContentSchema
from ..database import get_supabase_client
from ..core.logging import logger
from ..core.config import get_settings

DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"
CONTENT_FILE = DATA_DIR / "homepage_content.json"

DEFAULT_HOMEPAGE_DATA = {
    "section_order": ["hero", "showcase", "capabilities", "community"],
    "hero": {
        "is_visible": True,
        "eyebrow": "A HYBRID COMPANY",
        "headline_line1": "Building Technology for",
        "headline_line2": "People, Travel & Beyond.",
        "description": (
            "MID Technology Private Limited is a product-focused technology company "
            "building innovative digital platforms that connect people, places and possibilities."
        ),
        "primary_cta_text": "Explore Our Products",
        "primary_cta_link": "/products",
        "secondary_cta_text": "About MID",
        "secondary_cta_link": "/about",
        "background_image": "/hero-bg.png",
    },
    "showcase": {
        "is_visible": True,
        "heading": "Innovating at the Intersection of Technology & Travel",
        "description": (
            "As the parent company of TripO, MID Technology is focused on building digital products "
            "that make travel seamless and technology accessible. We believe in creating platforms "
            "that genuinely improve how people experience the world."
        ),
        "cards": [
            {
                "id": "card-product-first",
                "title": "Product-First Approach",
                "description": "We build products that solve real problems, focusing on user experience, reliability, and scalable architecture.",
                "badge": "Our Philosophy",
                "tags": ["Product Design", "User Experience"],
                "image": "/card-product-design.svg",
                "image_alt": "Product-First Approach illustration showing user experience and scalable system architecture",
                "link": "/products",
                "is_visible": True,
            },
            {
                "id": "card-tripo-innovation",
                "title": "Travel Innovation",
                "description": "Our flagship product TripO is redefining how people discover, plan, and experience travel adventures.",
                "badge": "Flagship Product",
                "tags": ["TripO", "Travel Technology"],
                "image": "/card-tripo-flagship.svg",
                "image_alt": "TripO flagship travel app platform discovery and planning preview",
                "link": "https://tripoapp.in/",
                "is_visible": True,
            },
            {
                "id": "card-technology-driven",
                "title": "Technology-Driven",
                "description": "Leveraging modern web frameworks and intelligent automation to deliver seamless, performant platforms.",
                "badge": "Our Approach",
                "tags": ["Engineering", "Innovation"],
                "image": "/card-technology-driven.svg",
                "image_alt": "Technology-Driven engineering and cloud automation platform architecture",
                "link": "/services",
                "is_visible": True,
            },
        ],
    },
    "capabilities": {
        "is_visible": True,
        "eyebrow": "OUR CAPABILITIES",
        "heading": "Engineering Digital Excellence",
        "subtitle": "From concept to scale, we combine modern technology with human-centred design to deliver robust, impact-driven platforms.",
        "features": [
            {
                "id": "feat-1",
                "title": "Product-First Engineering",
                "description": "Build digital products around real user needs and practical business outcomes.",
                "icon_name": "terminal",
                "is_visible": True,
            },
            {
                "id": "feat-2",
                "title": "AI & Intelligent Automation",
                "description": "Integrate AI capabilities and automation into useful digital experiences.",
                "icon_name": "brain",
                "is_visible": True,
            },
            {
                "id": "feat-3",
                "title": "Scalable Architecture",
                "description": "Design reliable platforms that can evolve with business requirements.",
                "icon_name": "server",
                "is_visible": True,
            },
            {
                "id": "feat-4",
                "title": "Travel Technology Innovation",
                "description": "Develop technology that improves travel discovery and planning.",
                "icon_name": "plane",
                "is_visible": True,
            },
            {
                "id": "feat-5",
                "title": "Modern Web Development",
                "description": "Build responsive, maintainable, high-performance web applications.",
                "icon_name": "code",
                "is_visible": True,
            },
            {
                "id": "feat-6",
                "title": "User-Centred Experiences",
                "description": "Create intuitive interfaces with usability and accessibility in mind.",
                "icon_name": "users",
                "is_visible": True,
            },
            {
                "id": "feat-7",
                "title": "Secure & Reliable Systems",
                "description": "Prioritize security, stability, and responsible engineering practices.",
                "icon_name": "shield",
                "is_visible": True,
            },
            {
                "id": "feat-8",
                "title": "Continuous Innovation",
                "description": "Improve products through iteration, experimentation, and emerging technology.",
                "icon_name": "rocket",
                "is_visible": True,
            },
        ],
    },
    "community": {
        "is_visible": True,
        "badge": "OUR COMMUNITY",
        "headline": "We bring together the people who build technology, the businesses that use it, and the communities that grow with it.",
        "description": "MID Technology is committed to building digital platforms that make technology accessible and travel seamless. Our community connects passionate creators, forward-looking teams, and travelers worldwide.",
        "avatars": [
            {
                "id": "engineer",
                "name": "Aarav Sharma",
                "role": "Platform Engineering",
                "quote": "Architecting resilient, scalable platforms that power our core digital product ecosystem.",
                "image": "/avatar-engineer.svg",
            },
            {
                "id": "designer",
                "name": "Elena Vance",
                "role": "Product & Experience",
                "quote": "Designing seamless, human-centred interfaces where intuitive interaction meets scalable design systems.",
                "image": "/avatar-designer.svg",
            },
            {
                "id": "traveler",
                "name": "Marcus Sterling",
                "role": "TripO Community Lead",
                "quote": "Connecting travelers worldwide through discovery, curated itineraries, and vibrant community insights.",
                "image": "/avatar-traveler.svg",
            },
        ],
        "stats": [
            {
                "id": "tripo",
                "tag": "FLAGSHIP PLATFORM",
                "title": "Travel Innovation",
                "value": "TripO Ecosystem",
                "description": "Redefining travel discovery, curated planning, and seamless booking for modern travelers.",
                "icon_name": "compass",
            },
            {
                "id": "engineering",
                "tag": "CORE CAPABILITY",
                "title": "Product Engineering",
                "value": "Scalable Architecture",
                "description": "Engineered with modern frameworks, reliable microservices, and high-throughput systems.",
                "icon_name": "code",
            },
            {
                "id": "network",
                "tag": "NETWORK FOCUS",
                "title": "Global Reach",
                "value": "Connected Platforms",
                "description": "Bridging technology, businesses, and everyday users across travel and enterprise domains.",
                "icon_name": "globe",
            },
            {
                "id": "automation",
                "tag": "MODERN APPROACH",
                "title": "Intelligent Systems",
                "value": "AI & Automation",
                "description": "Leveraging intelligent workflows to eliminate operational friction and deliver fast performance.",
                "icon_name": "sparkles",
            },
        ],
    },
    "updated_at": "2026-11-27T12:00:00Z",
}

# In-memory cache with short TTL to prevent stale state across multi-worker instances
_CACHED_CONTENT = None
_CACHED_TIMESTAMP = 0.0
CACHE_TTL_SECONDS = 5.0


def get_homepage_content(bypass_cache: bool = False) -> dict:
    """Retrieve homepage content with multi-tier persistence (Supabase -> File -> Default)."""
    global _CACHED_CONTENT, _CACHED_TIMESTAMP

    now = time.time()
    if _CACHED_CONTENT and not bypass_cache and (now - _CACHED_TIMESTAMP < CACHE_TTL_SECONDS):
        return _CACHED_CONTENT

    # 1. Primary: Load from Supabase production database
    try:
        supabase = get_supabase_client()
        res = supabase.table("homepage_content").select("*").eq("id", "main").single().execute()
        if res.is_success and res.data and "content" in res.data and isinstance(res.data["content"], dict) and "hero" in res.data["content"]:
            _CACHED_CONTENT = res.data["content"]
            _CACHED_TIMESTAMP = now
            save_to_local_file(_CACHED_CONTENT)
            return _CACHED_CONTENT
    except Exception as e:
        logger.debug(f"Supabase homepage_content lookup skipped/unavailable: {e}")

    # 2. Secondary: Load from local persistent storage file
    if CONTENT_FILE.exists():
        try:
            with open(CONTENT_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                _CACHED_CONTENT = data
                _CACHED_TIMESTAMP = now
                return _CACHED_CONTENT
        except Exception as e:
            logger.warning(f"Failed to read local homepage content file: {e}")

    # 3. Default fallback
    if _CACHED_CONTENT:
        return _CACHED_CONTENT

    _CACHED_CONTENT = deepcopy(DEFAULT_HOMEPAGE_DATA)
    _CACHED_TIMESTAMP = now
    save_to_local_file(_CACHED_CONTENT)
    return _CACHED_CONTENT


def save_to_local_file(data: dict) -> None:
    """Safely persist content dictionary to disk."""
    try:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        temp_file = CONTENT_FILE.with_suffix(".tmp")
        with open(temp_file, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        temp_file.replace(CONTENT_FILE)
    except Exception as e:
        logger.error(f"Error persisting homepage content to file: {e}")


def save_homepage_content(data: HomePageContentSchema, sync_styles: bool = True) -> dict:
    """Save updated homepage content across in-memory cache, file and Supabase."""
    global _CACHED_CONTENT, _CACHED_TIMESTAMP

    content_dict = data.model_dump()
    content_dict["updated_at"] = datetime.now(timezone.utc).isoformat()

    # Update in-memory & file
    _CACHED_CONTENT = content_dict
    _CACHED_TIMESTAMP = time.time()
    save_to_local_file(content_dict)

    # Persist to Supabase with upsert
    settings = get_settings()
    if settings.SUPABASE_URL and (settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_ANON_KEY):
        try:
            supabase = get_supabase_client()
            res = supabase.table("homepage_content").upsert(
                {"id": "main", "content": content_dict, "updated_at": content_dict["updated_at"]},
                on_conflict="id",
            ).execute()
            if res.is_success:
                logger.info("Homepage content successfully persisted to Supabase")
            else:
                logger.error(f"Supabase homepage write returned {res.status_code}: {res.raw_text}")
                raise RuntimeError(f"Database persistence failed ({res.status_code}): {res.raw_text}")
        except Exception as e:
            logger.error(f"Supabase homepage sync exception: {e}")
            raise

    # Bidirectionally synchronize hero background image to section-styles
    if sync_styles:
        try:
            bg_image = content_dict.get("hero", {}).get("background_image")
            if bg_image:
                from .pages_content import get_page_content, save_page_content
                styles_content = get_page_content("section-styles", bypass_cache=True)
                styles_dict = styles_content.get("styles") or {}
                home_hero = styles_dict.setdefault("home", {}).setdefault("hero", {})
                bg_obj = home_hero.setdefault("background", {})
                if bg_obj.get("image_url") != bg_image:
                    bg_obj["image_url"] = bg_image
                    styles_content["styles"] = styles_dict
                    save_page_content("section-styles", styles_content, sync_homepage=False)
                    logger.info(f"Synchronized hero background image to section-styles: {bg_image}")
        except Exception as e:
            logger.warning(f"Could not synchronize hero background to section-styles: {e}")

    return _CACHED_CONTENT


def reset_homepage_content() -> dict:
    """Reset homepage content back to default verified state."""
    global _CACHED_CONTENT

    content_dict = deepcopy(DEFAULT_HOMEPAGE_DATA)
    content_dict["updated_at"] = datetime.now(timezone.utc).isoformat()

    _CACHED_CONTENT = content_dict
    save_to_local_file(content_dict)

    settings = get_settings()
    if settings.SUPABASE_URL and (settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_ANON_KEY):
        try:
            supabase = get_supabase_client()
            res = supabase.table("homepage_content").upsert(
                {"id": "main", "content": content_dict, "updated_at": content_dict["updated_at"]},
                on_conflict="id",
            ).execute()
            if res.is_success:
                logger.info("Homepage content reset persisted to Supabase")
            else:
                logger.error(f"Supabase homepage reset returned {res.status_code}: {res.raw_text}")
                raise RuntimeError(f"Database reset failed ({res.status_code}): {res.raw_text}")
        except Exception as e:
            logger.error(f"Supabase homepage reset exception: {e}")
            raise

    return _CACHED_CONTENT
