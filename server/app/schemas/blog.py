from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class BlogCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=255)
    content: str = Field(..., min_length=10)
    status: str = "PUBLISHED"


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
