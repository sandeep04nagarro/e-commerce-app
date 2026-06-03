from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select, func

from core.config import settings
from core.database import get_db, init_db
from core.security import get_password_hash
from models import User as UserModel
from routers import admin, products, search, users, orders, cart

app = FastAPI(title=settings.PROJECT_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(admin.router)
app.include_router(products.router)
app.include_router(search.router)
app.include_router(users.router)
app.include_router(orders.router)
app.include_router(cart.router)

@app.on_event("startup")
async def startup():
    await init_db()
    async for db in get_db():
        try:
            result = await db.execute(select(func.count()).select_from(UserModel))
            count = result.scalar()
            if count == 0:
                demo_pw = get_password_hash("demo1234")
                db.add(UserModel(id="1", email="demo@example.com", name="Demo User", hashed_password=demo_pw))
                test_pw = get_password_hash("test1234")
                db.add(UserModel(id="2", email="test@test.com", name="Test User", hashed_password=test_pw))
                await db.commit()
            
            # Promote sandeep@mail.com to admin if it exists
            admin_result = await db.execute(select(UserModel).where(UserModel.email == "sandeep@mail.com"))
            admin_user = admin_result.scalar_one_or_none()
            if admin_user:
                admin_user.role = "admin"
                admin_user.active = True
                await db.commit()
        finally:
            await db.close()
        break
