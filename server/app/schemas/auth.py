from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field, field_validator
from app.core.security import validate_safe_http_url


def _validate_password_strength(password: str) -> str:
    if len(password) < 8:
        raise ValueError("Password must be at least 8 characters long")
    if len(password.encode("utf-8")) > 72:
        raise ValueError("Password must not exceed 72 bytes")
    if not any(c.isupper() for c in password):
        raise ValueError("Password must contain at least one uppercase letter")
    if not any(c.islower() for c in password):
        raise ValueError("Password must contain at least one lowercase letter")
    if not any(c.isdigit() for c in password):
        raise ValueError("Password must contain at least one digit")
    return password


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    user: "UserSummary"


class TokenPayload(BaseModel):
    sub: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
    type: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class SkillProficiencyInput(BaseModel):
    skill_id: int
    proficiency: str = "INTERMEDIATE"


class StudentRegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=72)
    name: str = Field(..., min_length=2, max_length=150)
    college_id: Optional[int] = None
    github_url: Optional[str] = Field(None, max_length=500)
    linkedin_url: Optional[str] = Field(None, max_length=500)
    bio: Optional[str] = Field(None, max_length=2000)
    skills: Optional[List[SkillProficiencyInput]] = []

    @field_validator("password")
    @classmethod
    def check_password_strength(cls, v: str) -> str:
        return _validate_password_strength(v)

    @field_validator("github_url", "linkedin_url")
    @classmethod
    def check_urls(cls, v: Optional[str]) -> Optional[str]:
        return validate_safe_http_url(v)


class OrganizationInput(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    cin: str = Field(..., min_length=5, max_length=50, description="Corporate Identification Number")
    email: EmailStr
    website: Optional[str] = Field(None, max_length=500)

    @field_validator("website")
    @classmethod
    def check_website(cls, v: Optional[str]) -> Optional[str]:
        return validate_safe_http_url(v)


class OrganizerRegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=72)
    organization: OrganizationInput

    @field_validator("password")
    @classmethod
    def check_password_strength(cls, v: str) -> str:
        return _validate_password_strength(v)


class UserSummary(BaseModel):
    user_id: int
    email: str
    role: str
    verification_status: Optional[str] = None
    organization_id: Optional[int] = None

    class Config:
        from_attributes = True


Token.model_rebuild()
