from pydantic import BaseModel, Field
from typing import Optional


class HeroSectionSchema(BaseModel):
    is_visible: bool = True
    eyebrow: str = Field("A HYBRID COMPANY", max_length=100)
    headline_line1: str = Field("Building Technology for", max_length=150)
    headline_line2: str = Field("People, Travel & Beyond.", max_length=150)
    description: str = Field(..., max_length=1000)
    primary_cta_text: str = Field("Explore Our Products", max_length=80)
    primary_cta_link: str = Field("/products", max_length=200)
    secondary_cta_text: str = Field("About MID", max_length=80)
    secondary_cta_link: str = Field("/about", max_length=200)
    background_image: str = Field("/hero-bg.png", max_length=300)


class ShowcaseCardSchema(BaseModel):
    id: str
    title: str = Field(..., max_length=100)
    description: str = Field(..., max_length=500)
    badge: str = Field("", max_length=50)
    tags: list[str] = Field(default_factory=list)
    image: str = Field(..., max_length=300)
    image_alt: str = Field(..., max_length=200)
    link: str = Field(..., max_length=300)
    is_visible: bool = True


class ShowcaseSectionSchema(BaseModel):
    is_visible: bool = True
    heading: str = Field(..., max_length=200)
    description: str = Field(..., max_length=1000)
    cards: list[ShowcaseCardSchema] = Field(default_factory=list)


class CapabilityItemSchema(BaseModel):
    id: str
    title: str = Field(..., max_length=100)
    description: str = Field(..., max_length=400)
    icon_name: str = Field("terminal", max_length=50)
    is_visible: bool = True


class CapabilitiesSectionSchema(BaseModel):
    is_visible: bool = True
    eyebrow: str = Field("OUR CAPABILITIES", max_length=100)
    heading: str = Field("Engineering Digital Excellence", max_length=200)
    subtitle: str = Field(..., max_length=600)
    features: list[CapabilityItemSchema] = Field(default_factory=list)


class CommunityAvatarSchema(BaseModel):
    id: str
    name: str = Field(..., max_length=100)
    role: str = Field(..., max_length=120)
    quote: str = Field(..., max_length=400)
    image: str = Field(..., max_length=300)


class CommunityStatSchema(BaseModel):
    id: str
    tag: str = Field(..., max_length=60)
    title: str = Field(..., max_length=100)
    value: str = Field(..., max_length=100)
    description: str = Field(..., max_length=300)
    icon_name: str = Field("compass", max_length=50)


class CommunitySectionSchema(BaseModel):
    is_visible: bool = True
    badge: str = Field("OUR COMMUNITY", max_length=60)
    headline: str = Field(..., max_length=300)
    description: str = Field(..., max_length=1000)
    avatars: list[CommunityAvatarSchema] = Field(default_factory=list)
    stats: list[CommunityStatSchema] = Field(default_factory=list)


class HomePageContentSchema(BaseModel):
    section_order: list[str] = Field(
        default_factory=lambda: ["hero", "showcase", "capabilities", "community"]
    )
    hero: HeroSectionSchema
    showcase: ShowcaseSectionSchema
    capabilities: CapabilitiesSectionSchema
    community: CommunitySectionSchema
    updated_at: Optional[str] = None
