from .auth import router as auth_router
from .projects import router as projects_router
from .admin import router as admin_router
from .dashboard import router as dashboard_router
from .portfolio import router as portfolio_router

__all__ = [
    "auth_router",
    "projects_router",
    "admin_router",
    "dashboard_router",
    "portfolio_router"
] 