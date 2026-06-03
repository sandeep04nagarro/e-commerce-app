import uuid
from datetime import datetime, timedelta, timezone
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from models import User as UserModel, Order as OrderModel, AdminProduct as ProductModel
from schemas import ProductCreate, ProductUpdate, OrderStatusUpdate, UserStatusUpdate

async def get_dashboard_stats(db: AsyncSession) -> dict:
    revenue_result = await db.execute(select(func.coalesce(func.sum(OrderModel.total), 0)))
    total_revenue = revenue_result.scalar()
    orders_result = await db.execute(select(func.count(OrderModel.id)))
    total_orders = orders_result.scalar()
    products_result = await db.execute(select(func.count(ProductModel.id)))
    total_products = products_result.scalar()
    users_result = await db.execute(select(func.count(UserModel.id)))
    total_users = users_result.scalar()

    recent_result = await db.execute(
        select(OrderModel).order_by(OrderModel.createdAt.desc()).limit(5)
    )
    recent_orders = [
        {"id": o.id, "user_id": o.user_id, "items": o.items, "shippingAddress": o.shippingAddress,
         "total": o.total, "status": o.status, "createdAt": o.createdAt}
        for o in recent_result.scalars().all()
    ]

    today = datetime.now(timezone.utc)
    revenue_last_7_days = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0).isoformat()
        day_end = day.replace(hour=23, minute=59, second=59, microsecond=999999).isoformat()
        day_result = await db.execute(
            select(func.coalesce(func.sum(OrderModel.total), 0))
            .where(OrderModel.createdAt >= day_start)
            .where(OrderModel.createdAt <= day_end)
        )
        revenue_last_7_days.append({
            "date": day.strftime("%Y-%m-%d"),
            "revenue": float(day_result.scalar())
        })

    return {
        "total_revenue": float(total_revenue),
        "total_orders": total_orders,
        "total_products": total_products,
        "total_users": total_users,
        "recent_orders": recent_orders,
        "revenue_last_7_days": revenue_last_7_days,
    }

async def get_all_orders(db: AsyncSession, status: str = None, search: str = None, page: int = 1, limit: int = 20):
    query = select(OrderModel)
    if status:
        query = query.where(OrderModel.status == status)
    if search:
        query = query.where(OrderModel.id.ilike(f"%{search}%"))
    query = query.order_by(OrderModel.createdAt.desc()).offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    orders = [
        {"id": o.id, "user_id": o.user_id, "items": o.items, "shippingAddress": o.shippingAddress,
         "total": o.total, "status": o.status, "createdAt": o.createdAt}
        for o in result.scalars().all()
    ]
    count_query = select(func.count(OrderModel.id))
    if status:
        count_query = count_query.where(OrderModel.status == status)
    if search:
        count_query = count_query.where(OrderModel.id.ilike(f"%{search}%"))
    count_result = await db.execute(count_query)
    total = count_result.scalar()
    return {"orders": orders, "total": total, "page": page, "limit": limit}

async def update_order_status(db: AsyncSession, order_id: str, status_update: OrderStatusUpdate):
    result = await db.execute(select(OrderModel).where(OrderModel.id == order_id))
    order = result.scalar_one_or_none()
    if not order:
        return None
    order.status = status_update.status
    await db.commit()
    await db.refresh(order)
    return {"id": order.id, "user_id": order.user_id, "items": order.items, "shippingAddress": order.shippingAddress,
            "total": order.total, "status": order.status, "createdAt": order.createdAt}

async def get_all_products(db: AsyncSession, page: int = 1, limit: int = 20):
    result = await db.execute(
        select(ProductModel).order_by(ProductModel.created_at.desc()).offset((page - 1) * limit).limit(limit)
    )
    products = [
        {"id": p.id, "title": p.title, "description": p.description, "price": p.price,
         "category": p.category, "image": p.image, "stock": p.stock,
         "created_by": p.created_by, "created_at": p.created_at.isoformat() if p.created_at else None}
        for p in result.scalars().all()
    ]
    count_result = await db.execute(select(func.count(ProductModel.id)))
    total = count_result.scalar()
    return {"products": products, "total": total, "page": page, "limit": limit}

async def create_product(db: AsyncSession, product: ProductCreate, user_id: str):
    new_product = ProductModel(
        id=f"PROD-{uuid.uuid4().hex[:12]}",
        title=product.title,
        description=product.description,
        price=product.price,
        category=product.category,
        image=product.image,
        stock=product.stock,
        created_by=user_id,
    )
    db.add(new_product)
    await db.commit()
    await db.refresh(new_product)
    return {"id": new_product.id, "title": new_product.title, "description": new_product.description,
            "price": new_product.price, "category": new_product.category, "image": new_product.image,
            "stock": new_product.stock, "created_by": new_product.created_by,
            "created_at": new_product.created_at.isoformat() if new_product.created_at else None}

async def update_product(db: AsyncSession, product_id: str, product: ProductUpdate):
    result = await db.execute(select(ProductModel).where(ProductModel.id == product_id))
    existing = result.scalar_one_or_none()
    if not existing:
        return None
    update_data = product.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(existing, key, value)
    await db.commit()
    await db.refresh(existing)
    return {"id": existing.id, "title": existing.title, "description": existing.description,
            "price": existing.price, "category": existing.category, "image": existing.image,
            "stock": existing.stock, "created_by": existing.created_by,
            "created_at": existing.created_at.isoformat() if existing.created_at else None}

async def delete_product(db: AsyncSession, product_id: str):
    result = await db.execute(select(ProductModel).where(ProductModel.id == product_id))
    product = result.scalar_one_or_none()
    if not product:
        return None
    await db.delete(product)
    await db.commit()
    return True

async def get_all_users(db: AsyncSession, page: int = 1, limit: int = 20):
    query = select(UserModel).order_by(UserModel.created_at.desc()).offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    users = result.scalars().all()
    count_result = await db.execute(select(func.count(UserModel.id)))
    total = count_result.scalar()
    user_list = []
    for u in users:
        orders_count_result = await db.execute(select(func.count(OrderModel.id)).where(OrderModel.user_id == u.id))
        user_list.append({
            "id": u.id, "email": u.email, "name": u.name, "role": u.role,
            "active": u.active, "created_at": u.created_at.isoformat() if u.created_at else None,
            "orders_count": orders_count_result.scalar()
        })
    return {"users": user_list, "total": total, "page": page, "limit": limit}

async def update_user_status(db: AsyncSession, user_id: str, status_update: UserStatusUpdate):
    result = await db.execute(select(UserModel).where(UserModel.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        return None
    user.active = status_update.active
    await db.commit()
    await db.refresh(user)
    return {"id": user.id, "email": user.email, "name": user.name, "role": user.role,
            "active": user.active, "created_at": user.created_at.isoformat() if user.created_at else None}

async def promote_to_admin(db: AsyncSession, email: str):
    result = await db.execute(select(UserModel).where(UserModel.email == email))
    user = result.scalar_one_or_none()
    if not user:
        return None
    user.role = "admin"
    await db.commit()
    await db.refresh(user)
    return {"id": user.id, "email": user.email, "name": user.name, "role": user.role, "active": user.active}
