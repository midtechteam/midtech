from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


# --- Contact ---

class ContactCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    email: EmailStr
    company: Optional[str] = Field(None, max_length=200)
    subject: str = Field(..., min_length=3, max_length=300)
    message: str = Field(..., min_length=10, max_length=5000)


class ContactResponse(BaseModel):
    id: str
    name: str
    email: str
    company: Optional[str] = None
    subject: str
    message: str
    status: str
    created_at: str


class ContactStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(new|read|replied|archived)$")


# --- Careers ---

class JobOpeningResponse(BaseModel):
    id: str
    title: str
    slug: str
    department: str
    location: str
    employment_type: str
    description: str
    requirements: list[str]
    is_published: bool
    created_at: str
    updated_at: str


class JobApplicationCreate(BaseModel):
    applicant_name: str = Field(..., min_length=2, max_length=200)
    email: EmailStr
    phone: str = Field(..., min_length=7, max_length=20)
    cover_letter: Optional[str] = Field(None, max_length=5000)


class JobApplicationResponse(BaseModel):
    id: str
    applicant_name: str
    email: str
    phone: str
    status: str
    created_at: str
    job_title: Optional[str] = None


# --- Products ---

class ProductResponse(BaseModel):
    id: str
    name: str
    slug: str
    tagline: str
    description: str
    features: list[str]
    url: Optional[str] = None
    image_url: Optional[str] = None
    image_fit: Optional[str] = "contain"


# --- Auth ---

class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# --- Health ---

class HealthResponse(BaseModel):
    status: str
    version: str
    timestamp: str


# --- Homepage Content ---
from .homepage import (
    HeroSectionSchema,
    ShowcaseCardSchema,
    ShowcaseSectionSchema,
    CapabilityItemSchema,
    CapabilitiesSectionSchema,
    CommunityAvatarSchema,
    CommunityStatSchema,
    CommunitySectionSchema,
    HomePageContentSchema,
)
