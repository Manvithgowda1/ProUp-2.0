from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.models.blog import Blog
from app.models.user import User
from app.schemas.blog import BlogCreate, BlogResponse
from app.schemas.common import APIResponse
from app.api.deps import require_admin

router = APIRouter(prefix="/blogs", tags=["Blogs & Career Resources"])


@router.get("", response_model=APIResponse[List[BlogResponse]])
async def list_blogs(
    search: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Blog)
        .where(Blog.status == "PUBLISHED")
        .options(selectinload(Blog.author))
        .order_by(Blog.created_at.desc())
    )
    if search:
        fmt = f"%{search}%"
        stmt = stmt.where(Blog.title.ilike(fmt) | Blog.content.ilike(fmt))

    result = await db.execute(stmt)
    blogs = result.scalars().all()

    items = [
        BlogResponse(
            blog_id=b.blog_id,
            author_id=b.author_id,
            author_email=b.author.email if b.author else None,
            title=b.title,
            content=b.content,
            status=b.status,
            created_at=b.created_at,
            updated_at=b.updated_at,
        )
        for b in blogs
    ]
    return APIResponse(data=items)


@router.get("/{blog_id}", response_model=APIResponse[BlogResponse])
async def get_blog(blog_id: int, db: AsyncSession = Depends(get_db)):
    stmt = (
        select(Blog)
        .where(Blog.blog_id == blog_id)
        .options(selectinload(Blog.author))
    )
    blog = (await db.execute(stmt)).scalar_one_or_none()
    if not blog:
        raise HTTPException(status_code=404, detail="Blog not found")

    return APIResponse(
        data=BlogResponse(
            blog_id=blog.blog_id,
            author_id=blog.author_id,
            author_email=blog.author.email if blog.author else None,
            title=blog.title,
            content=blog.content,
            status=blog.status,
            created_at=blog.created_at,
            updated_at=blog.updated_at,
        )
    )


@router.post("", response_model=APIResponse[BlogResponse], status_code=status.HTTP_201_CREATED)
async def create_blog(
    req: BlogCreate,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    blog = Blog(
        author_id=current_user.user_id,
        title=req.title,
        content=req.content,
        status=req.status.upper() if req.status else "PUBLISHED",
    )
    db.add(blog)
    await db.commit()
    await db.refresh(blog)

    return APIResponse(
        message="Blog published successfully",
        data=BlogResponse(
            blog_id=blog.blog_id,
            author_id=blog.author_id,
            author_email=current_user.email,
            title=blog.title,
            content=blog.content,
            status=blog.status,
            created_at=blog.created_at,
            updated_at=blog.updated_at,
        ),
    )


@router.delete("/{blog_id}", response_model=APIResponse[dict])
async def delete_blog(
    blog_id: int,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Blog).where(Blog.blog_id == blog_id)
    blog = (await db.execute(stmt)).scalar_one_or_none()
    if not blog:
        raise HTTPException(status_code=404, detail="Blog not found")

    await db.delete(blog)
    await db.commit()
    return APIResponse(message="Blog deleted", data={"blog_id": blog_id})
