from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from core.database import get_db
from core.deps import get_current_admin
from schemas import ProductCreate, ProductUpdate, OrderStatusUpdate, UserStatusUpdate
from services import admin_service

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/stats")
async def get_stats(
    admin: dict = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    return await admin_service.get_dashboard_stats(db)


@router.get("/orders")
async def list_orders(
    page: int = 1,
    limit: int = 20,
    status: str = None,
    search: str = None,
    admin: dict = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    return await admin_service.get_all_orders(
        db, status=status, search=search, page=page, limit=limit
    )


@router.patch("/orders/{order_id}/status")
async def update_status(
    order_id: str,
    body: OrderStatusUpdate,
    admin: dict = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await admin_service.update_order_status(db, order_id, body)
    if not result:
        raise HTTPException(404, "Order not found")
    return result


@router.get("/products")
async def list_products(
    page: int = 1,
    limit: int = 20,
    admin: dict = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    return await admin_service.get_all_products(db, page=page, limit=limit)


@router.post("/products")
async def create_product(
    body: ProductCreate,
    admin: dict = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    return await admin_service.create_product(db, body, admin["id"])


@router.put("/products/{product_id}")
async def update_product(
    product_id: str,
    body: ProductUpdate,
    admin: dict = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await admin_service.update_product(db, product_id, body)
    if not result:
        raise HTTPException(404, "Product not found")
    return result


@router.delete("/products/{product_id}")
async def delete_product(
    product_id: str,
    admin: dict = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await admin_service.delete_product(db, product_id)
    if not result:
        raise HTTPException(404, "Product not found")
    return {"ok": True}


@router.get("/users")
async def list_users(
    page: int = 1,
    limit: int = 20,
    admin: dict = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    return await admin_service.get_all_users(db, page=page, limit=limit)


@router.patch("/users/{user_id}/status")
async def update_user_status(
    user_id: str,
    body: UserStatusUpdate,
    admin: dict = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await admin_service.update_user_status(db, user_id, body)
    if not result:
        raise HTTPException(404, "User not found")
    return result


@router.post("/seed/products")
async def seed_products(
    admin: dict = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    import httpx

    async with httpx.AsyncClient() as client:
        resp = await client.get("https://dummyjson.com/products?limit=30")
        data = resp.json()
        created = []
        for item in data["products"]:
            product = await admin_service.create_product(
                db,
                ProductCreate(
                    title=item["title"],
                    description=item["description"],
                    price=float(item["price"]),
                    category=item["category"],
                    image=item["thumbnail"],
                    stock=item.get("stock", 0),
                ),
                admin["id"],
            )
            created.append(product)
        return {"ok": True, "count": len(created)}
