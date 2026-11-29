from typing import Optional, List
import re
from pydantic import BaseModel, Field, field_validator


# --- About Page ---

class AboutValueItem(BaseModel):
    id: str
    icon: str = "Lightbulb"
    title: str = Field(..., min_length=1, max_length=100)
    desc: str = Field(..., min_length=1, max_length=500)


class AboutPageHeader(BaseModel):
    eyebrow: str = "About Us"
    title: str = "Building the Future of Digital Experiences"
    description: str = (
        "MID Technology Private Limited (MID) is a product-focused technology company "
        "dedicated to building innovative digital platforms that connect people, places and possibilities."
    )


class AboutStorySection(BaseModel):
    title: str = "Our Story"
    paragraphs: List[str] = [
        "MID Technology Private Limited was founded with a clear mission: to build technology products that genuinely improve people's lives. As a product-focused company, we channel our energy into creating digital platforms that solve real problems.",
        "Our flagship product, TripO, represents our commitment to innovation in the travel space. Through TripO, we're redefining how people discover, plan, and experience travel — making it more accessible, connected, and enjoyable.",
        "As MID Technology, we continue to explore new opportunities to apply technology across different domains, always keeping our users at the center of everything we build.",
    ]


class AboutBlock(BaseModel):
    title: str
    description: str


class AboutRelationship(BaseModel):
    title: str = "MID & TripO"
    description: str = (
        "TripO is the flagship product of MID Technology Private Limited. While MID focuses on "
        "building the technology foundation and exploring new product opportunities, TripO delivers "
        "an innovative travel experience platform directly to users."
    )
    button_text: str = "Visit TripO"
    button_url: str = "https://tripoapp.in/"


class AboutPageContent(BaseModel):
    header: AboutPageHeader = Field(default_factory=AboutPageHeader)
    story: AboutStorySection = Field(default_factory=AboutStorySection)
    mission: AboutBlock = Field(
        default_factory=lambda: AboutBlock(
            title="Our Mission",
            description="To build innovative digital products that connect people, places and possibilities — creating technology that makes a meaningful difference in how people live, work, and travel.",
        )
    )
    vision: AboutBlock = Field(
        default_factory=lambda: AboutBlock(
            title="Our Vision",
            description="To become a leading product technology company known for building platforms that redefine industries and empower users through thoughtful, user-centric innovation.",
        )
    )
    relationship: AboutRelationship = Field(default_factory=AboutRelationship)
    values: List[AboutValueItem] = [
        AboutValueItem(id="val-1", icon="Lightbulb", title="Innovation", desc="We embrace new ideas and technologies to build products that push boundaries."),
        AboutValueItem(id="val-2", icon="Users", title="People First", desc="Everything we build starts with understanding the needs of real people."),
        AboutValueItem(id="val-3", icon="Target", title="Focus", desc="We stay focused on our core mission — building great products that matter."),
        AboutValueItem(id="val-4", icon="Zap", title="Excellence", desc="We hold ourselves to the highest standards of quality in every product we ship."),
        AboutValueItem(id="val-5", icon="Heart", title="Integrity", desc="We operate with transparency and honesty in everything we do."),
        AboutValueItem(id="val-6", icon="Eye", title="Vision", desc="We think long-term and build with the future in mind."),
    ]
    updated_at: Optional[str] = None


# --- Products Page ---

class ProductItem(BaseModel):
    id: str
    name: str = Field(..., min_length=1, max_length=100)
    slug: str = Field(..., min_length=1, max_length=100)
    tagline: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1, max_length=3000)
    features: List[str] = []
    url: Optional[str] = None
    image_url: Optional[str] = None
    image_fit: Optional[str] = "contain"
    badge: Optional[str] = "A MID Technology Product"
    is_published: bool = True

    @field_validator("image_fit")
    @classmethod
    def validate_image_fit(cls, v: Optional[str]) -> Optional[str]:
        if not v:
            return "contain"
        allowed = {"cover", "contain", "fill", "original"}
        if v not in allowed:
            return "contain"
        return v


class ProductsPageHeader(BaseModel):
    eyebrow: str = "Our Products"
    title: str = "Products Built for People"
    description: str = (
        "At MID Technology, we build digital platforms that make a real difference. "
        "Our product ecosystem is centered around connecting people, places and possibilities."
    )


class ProductsPageContent(BaseModel):
    header: ProductsPageHeader = Field(default_factory=ProductsPageHeader)
    products: List[ProductItem] = [
        ProductItem(
            id="tripo-001",
            name="TripO",
            slug="tripo",
            tagline="Travel, Redefined.",
            description=(
                "TripO is a product of MID Technology Private Limited — an innovative travel platform "
                "designed to connect people with extraordinary travel experiences. TripO makes discovering, "
                "planning, and booking travel seamless and enjoyable."
            ),
            features=[
                "Discover unique travel destinations",
                "Seamless trip planning and booking",
                "Personalized recommendations",
                "Community-driven travel insights",
                "Real-time travel information",
            ],
            url="https://tripoapp.in/",
            image_url=None,
            badge="A MID Technology Product",
            is_published=True,
        )
    ]
    updated_at: Optional[str] = None


# --- Services Page ---

class ServiceItem(BaseModel):
    id: str
    icon: str = "Code"
    title: str = Field(..., min_length=1, max_length=100)
    description: str = Field(..., min_length=1, max_length=2000)
    capabilities: List[str] = []
    image_url: Optional[str] = None
    is_published: bool = True


class ServicesPageHeader(BaseModel):
    eyebrow: str = "Our Services"
    title: str = "Technology Services"
    description: str = (
        "We offer a range of technology services to help businesses build, scale, and innovate. "
        "Our expertise spans modern software development, AI, and digital transformation."
    )


class ServicesPageCTA(BaseModel):
    title: str = "Have a Project in Mind?"
    description: str = "Let's discuss how MID Technology can help build and scale your next digital product."
    button_text: str = "Get in Touch"
    button_url: str = "/contact"


class ServicesPageContent(BaseModel):
    header: ServicesPageHeader = Field(default_factory=ServicesPageHeader)
    cta: ServicesPageCTA = Field(default_factory=ServicesPageCTA)
    services: List[ServiceItem] = [
        ServiceItem(
            id="srv-1",
            icon="Code",
            title="Software Development",
            description="Custom software solutions built with modern technologies, designed for scalability and performance.",
            capabilities=["Full-stack development", "API design & development", "Cloud-native applications", "Microservices architecture"],
            is_published=True,
        ),
        ServiceItem(
            id="srv-2",
            icon="Smartphone",
            title="Web & Mobile Applications",
            description="Responsive web and native mobile applications that deliver exceptional user experiences across all devices.",
            capabilities=["Progressive Web Apps", "iOS & Android development", "Cross-platform solutions", "UI/UX design"],
            is_published=True,
        ),
        ServiceItem(
            id="srv-3",
            icon="Brain",
            title="AI Solutions",
            description="Intelligent solutions powered by artificial intelligence and machine learning to automate processes and drive insights.",
            capabilities=["Machine learning models", "Natural language processing", "Predictive analytics", "AI-powered automation"],
            is_published=True,
        ),
        ServiceItem(
            id="srv-4",
            icon="Cog",
            title="Automation",
            description="Streamline operations with intelligent automation solutions that reduce manual work and increase efficiency.",
            capabilities=["Process automation", "Workflow optimization", "Integration services", "DevOps & CI/CD"],
            is_published=True,
        ),
        ServiceItem(
            id="srv-5",
            icon="Layers",
            title="Product Engineering",
            description="End-to-end product development from concept to launch, with a focus on user-centered design and agile delivery.",
            capabilities=["Product strategy", "MVP development", "Iterative development", "Product scaling"],
            is_published=True,
        ),
        ServiceItem(
            id="srv-6",
            icon="Globe",
            title="Digital Platforms",
            description="Build and scale digital platforms that connect users, enable transactions, and create network effects.",
            capabilities=["Platform architecture", "Marketplace development", "SaaS platforms", "Real-time systems"],
            is_published=True,
        ),
    ]
    updated_at: Optional[str] = None


# --- Careers Page ---

class WhyJoinItem(BaseModel):
    id: str
    title: str = Field(..., min_length=1, max_length=100)
    desc: str = Field(..., min_length=1, max_length=500)


class JobOpeningItem(BaseModel):
    id: str
    title: str = Field(..., min_length=1, max_length=150)
    slug: str = Field(..., min_length=1, max_length=150)
    department: str = Field(..., min_length=1, max_length=100)
    location: str = Field(..., min_length=1, max_length=100)
    employment_type: str = "Full-time"
    description: str = Field(..., min_length=1, max_length=5000)
    requirements: List[str] = []
    is_published: bool = True
    created_at: Optional[str] = None
    updated_at: Optional[str] = None


class CareersPageHeader(BaseModel):
    eyebrow: str = "Careers"
    title: str = "Join Our Team"
    description: str = (
        "We're looking for passionate people who want to build technology that makes a difference. "
        "Join MID Technology and help us shape the future."
    )


class CareersWhyJoinSection(BaseModel):
    title: str = "Why Join MID?"
    items: List[WhyJoinItem] = [
        WhyJoinItem(id="wj-1", title="Build Products", desc="Work on products used by real people, not just client projects."),
        WhyJoinItem(id="wj-2", title="Modern Stack", desc="Use cutting-edge technologies and best practices daily."),
        WhyJoinItem(id="wj-3", title="Growth", desc="Continuous learning opportunities and career development."),
        WhyJoinItem(id="wj-4", title="Impact", desc="Your work directly shapes products that connect people and places."),
    ]


class CareersPageContent(BaseModel):
    header: CareersPageHeader = Field(default_factory=CareersPageHeader)
    why_join: CareersWhyJoinSection = Field(default_factory=CareersWhyJoinSection)
    job_openings: List[JobOpeningItem] = [
        JobOpeningItem(
            id="c1a8d052-7bfb-4c12-9c42-2d1e57c6b901",
            title="Senior Full-Stack Engineer",
            slug="senior-full-stack-engineer",
            department="Engineering",
            location="Bengaluru, India (Hybrid)",
            employment_type="Full-time",
            description="We are looking for a Senior Full-Stack Engineer to lead development of core platform features for MID Technology and TripO. You will architect and build scalable web and mobile applications, collaborate with product designers, and optimize system performance.",
            requirements=[
                "4+ years experience with React, TypeScript, and modern frontend tooling",
                "Strong backend development skills with Python (FastAPI/Django) or Node.js",
                "Experience with PostgreSQL, Supabase, and cloud architectures",
                "Passion for building consumer-facing product experiences",
                "Excellent communication and collaboration skills",
            ],
            is_published=True,
            created_at="2026-01-15T10:00:00Z",
            updated_at="2026-01-15T10:00:00Z",
        ),
        JobOpeningItem(
            id="c1a8d052-7bfb-4c12-9c42-2d1e57c6b902",
            title="Product Designer (UI/UX)",
            slug="product-designer-ui-ux",
            department="Design",
            location="Bengaluru, India (Hybrid)",
            employment_type="Full-time",
            description="Join our design team to craft intuitive, delightful interfaces for MID Technology digital platforms. You will define user journeys, create high-fidelity design systems, and partner closely with engineers to bring products from concept to launch.",
            requirements=[
                "3+ years experience designing web and mobile applications",
                "Proficiency in Figma, prototyping, and modern design systems",
                "Strong portfolio demonstrating user-centric problem solving",
                "Experience working directly with frontend development teams",
            ],
            is_published=True,
            created_at="2026-01-20T10:00:00Z",
            updated_at="2026-01-20T10:00:00Z",
        ),
    ]
    updated_at: Optional[str] = None


# --- Contact Page ---

class ContactPageHeader(BaseModel):
    eyebrow: str = "Contact"
    title: str = "Get in Touch"
    description: str = (
        "Have a question, want to partner with us, or interested in our products? "
        "We'd love to hear from you."
    )


class ContactInfoSection(BaseModel):
    email_label: str = "Email"
    email_description: str = "Reach out to us via our contact form and we'll respond promptly."
    email_address: str = "contact@midtechnology.com"
    location_label: str = "Location"
    location_value: str = "India"
    tripo_title: str = "Looking for TripO?"
    tripo_description: str = "For TripO-related inquiries, visit the TripO website directly."
    tripo_url: str = "https://tripoapp.in/"
    tripo_link_text: str = "Visit tripoapp.in →"


class ContactPageContent(BaseModel):
    header: ContactPageHeader = Field(default_factory=ContactPageHeader)
    info: ContactInfoSection = Field(default_factory=ContactInfoSection)
    updated_at: Optional[str] = None


# --- Website & Footer Settings ---

class SocialMediaLinks(BaseModel):
    linkedin: Optional[str] = "https://linkedin.com"
    github: Optional[str] = "https://github.com"
    twitter: Optional[str] = "https://twitter.com"
    instagram: Optional[str] = ""
    youtube: Optional[str] = ""

    @field_validator("instagram")
    @classmethod
    def validate_instagram(cls, v: Optional[str]) -> Optional[str]:
        if not v or not v.strip():
            return ""
        val = v.strip()
        pattern = r"^https?:\/\/(www\.)?(instagram\.com|instagr\.am)\/[a-zA-Z0-9_\.\-\/]+.*$"
        if not re.match(pattern, val, re.IGNORECASE):
            raise ValueError("Must be a valid Instagram URL (e.g. https://instagram.com/midtechnology)")
        return val

    @field_validator("youtube")
    @classmethod
    def validate_youtube(cls, v: Optional[str]) -> Optional[str]:
        if not v or not v.strip():
            return ""
        val = v.strip()
        pattern = r"^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/[a-zA-Z0-9_\.\-\/\@\?\&=\+]+.*$"
        if not re.match(pattern, val, re.IGNORECASE):
            raise ValueError("Must be a valid YouTube URL (e.g. https://youtube.com/@midtechnology)")
        return val


class WebsiteSettingsContent(BaseModel):
    social_links: SocialMediaLinks = Field(default_factory=SocialMediaLinks)
    updated_at: Optional[str] = None


# --- Section Design & Typography Customization ---

class TypographyElement(BaseModel):
    color: Optional[str] = None
    size: Optional[str] = None


class SectionTypography(BaseModel):
    heading: Optional[TypographyElement] = Field(default_factory=TypographyElement)
    subheading: Optional[TypographyElement] = Field(default_factory=TypographyElement)
    body: Optional[TypographyElement] = Field(default_factory=TypographyElement)
    supporting: Optional[TypographyElement] = Field(default_factory=TypographyElement)
    button: Optional[TypographyElement] = Field(default_factory=TypographyElement)


class SectionBackground(BaseModel):
    color: Optional[str] = None
    is_transparent: Optional[bool] = False
    image_url: Optional[str] = None
    image_size: Optional[str] = "cover"
    image_position: Optional[str] = "center"
    image_repeat: Optional[str] = "no-repeat"
    image_attachment: Optional[str] = "scroll"


class SectionStyle(BaseModel):
    background: Optional[SectionBackground] = Field(default_factory=SectionBackground)
    typography: Optional[SectionTypography] = Field(default_factory=SectionTypography)


class SectionStylesContent(BaseModel):
    # Mapping of page_id -> dict of section_id -> SectionStyle
    styles: dict[str, dict[str, Optional[SectionStyle]]] = Field(default_factory=dict)
    updated_at: Optional[str] = None

