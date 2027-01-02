from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, Field, field_validator


class BlogCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=255)
    content: str = Field(..., min_length=10, max_length=50000)
    status: Literal["DRAFT", "PUBLISHED"] = "PUBLISHED"

    @field_validator("status", mode="before")
    @classmethod
    def normalize_status(cls, v: str) -> str:
        return v.upper() if isinstance(v, str) else v


class BlogResponse(BaseModel):
    blog_id: int
    author_id: int
    author_email: Optional[str] = None
    title: str
    content: str
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
