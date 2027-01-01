import pytest
from pydantic import ValidationError

from app.core.config import Settings
from app.core.rate_limit import rate_limiter
from app.core.security import (
    create_access_token,
    decode_token,
    escape_like_pattern,
    get_password_hash,
    validate_safe_http_url,
    verify_password,
)
from app.schemas.auth import StudentRegisterRequest
from app.schemas.blog import BlogCreate
from app.schemas.student import StudentProfileUpdate


def test_production_config_requires_secret_key():
    with pytest.raises(ValueError, match="SECRET_KEY"):
        Settings(ENVIRONMENT="production", SECRET_KEY="", DEBUG=False)


def test_production_config_disallows_debug():
    with pytest.raises(ValueError, match="DEBUG"):
        Settings(
            ENVIRONMENT="production",
            SECRET_KEY="a" * 32,
            DEBUG=True,
        )


def test_validate_safe_http_url_blocks_xss_schemes():
    assert validate_safe_http_url("https://github.com/user") == "https://github.com/user"
    assert validate_safe_http_url("http://example.com") == "http://example.com"
    assert validate_safe_http_url(None) is None
    with pytest.raises(ValueError):
        validate_safe_http_url("javascript:alert(1)")
    with pytest.raises(ValueError):
        validate_safe_http_url("data:text/html,<script>alert(1)</script>")


def test_jwt_contains_iat_and_jti():
    token = create_access_token({"sub": "1", "role": "student"})
    payload = decode_token(token)
    assert payload is not None
    assert "iat" in payload
    assert "jti" in payload
    assert payload["type"] == "access"


def test_password_hashing_and_verification():
    hashed = get_password_hash("StrongPassword123")
    assert verify_password("StrongPassword123", hashed) is True
    assert verify_password("WrongPassword123", hashed) is False


def test_weak_password_rejected_by_schema():
    with pytest.raises(ValidationError):
        StudentRegisterRequest(
            email="weak@college.edu",
            password="weak",
            name="Weak Pass",
        )


def test_javascript_url_rejected_by_schemas():
    with pytest.raises(ValidationError):
        StudentRegisterRequest(
            email="xss@college.edu",
            password="StrongPassword123",
            name="XSS Student",
            github_url="javascript:alert(1)",
        )
    with pytest.raises(ValidationError):
        StudentProfileUpdate(resume_url="javascript:alert(1)")


def test_blog_status_restricted_to_draft_or_published():
    assert BlogCreate(title="Valid Blog", content="Long enough content here", status="draft").status == "DRAFT"
    with pytest.raises(ValidationError):
        BlogCreate(title="Invalid Blog", content="Long enough content here", status="ARBITRARY")


def test_escape_like_pattern():
    assert escape_like_pattern("100%_test\\") == "100\\%\\_test\\\\"


def test_rate_limiter_blocks_excessive_requests():
    rate_limiter.reset()
    for _ in range(15):
        rate_limiter.check("test_scope:127.0.0.1", max_requests=15, window_seconds=60)
    with pytest.raises(Exception) as exc_info:
        rate_limiter.check("test_scope:127.0.0.1", max_requests=15, window_seconds=60)
    assert getattr(exc_info.value, "status_code", None) == 429
    rate_limiter.reset()
