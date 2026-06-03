from typing import List, Optional
from datetime import datetime, timezone
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from models import User as UserModel, Address as AddressModel, Card as CardModel, Order as OrderModel, CartItem as CartItemModel
from schemas import UserCreate, AddressCreate, CardCreate

async def get_user_by_email(db: AsyncSession, email: str) -> Optional[dict]:
    result = await db.execute(select(UserModel).where(UserModel.email == email))
    user = result.scalar_one_or_none()
    if user:
        return {"id": user.id, "email": user.email, "name": user.name, "role": user.role, "active": user.active, "hashed_password": user.hashed_password}
    return None

async def create_user(db: AsyncSession, user_in: UserCreate, hashed_password: str) -> dict:
    user = UserModel(email=user_in.email, name=user_in.name, hashed_password=hashed_password)
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return {"id": user.id, "email": user.email, "name": user.name, "hashed_password": user.hashed_password, "role": user.role, "active": user.active}

async def update_user_name(db: AsyncSession, user_id: str, name: str) -> Optional[dict]:
    result = await db.execute(select(UserModel).where(UserModel.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        return None
    user.name = name
    await db.commit()
    await db.refresh(user)
    return {"id": user.id, "email": user.email, "name": user.name, "role": user.role, "active": user.active}

async def get_addresses(db: AsyncSession, user_id: str) -> List[dict]:
    result = await db.execute(select(AddressModel).where(AddressModel.user_id == user_id))
    return [{"id": a.id, "user_id": a.user_id, "fullName": a.fullName, "address": a.address,
             "city": a.city, "state": a.state, "postalCode": a.postalCode, "country": a.country,
             "phone": a.phone, "isDefault": a.isDefault} for a in result.scalars().all()]

async def create_address(db: AsyncSession, user_id: str, addr_in: AddressCreate) -> dict:
    addr = AddressModel(user_id=user_id, **addr_in.model_dump())
    if addr.isDefault:
        result = await db.execute(select(AddressModel).where(AddressModel.user_id == user_id, AddressModel.isDefault == True))
        for existing in result.scalars().all():
            existing.isDefault = False
    db.add(addr)
    await db.commit()
    await db.refresh(addr)
    return {"id": addr.id, "user_id": addr.user_id, "fullName": addr.fullName, "address": addr.address,
            "city": addr.city, "state": addr.state, "postalCode": addr.postalCode, "country": addr.country,
            "phone": addr.phone, "isDefault": addr.isDefault}

async def update_address(db: AsyncSession, user_id: str, address_id: str, updates: dict) -> Optional[dict]:
    result = await db.execute(select(AddressModel).where(AddressModel.id == address_id, AddressModel.user_id == user_id))
    addr = result.scalar_one_or_none()
    if not addr:
        return None
    if updates.get("isDefault"):
        result = await db.execute(select(AddressModel).where(AddressModel.user_id == user_id, AddressModel.isDefault == True))
        for existing in result.scalars().all():
            existing.isDefault = False
    for key, value in updates.items():
        setattr(addr, key, value)
    await db.commit()
    await db.refresh(addr)
    return {"id": addr.id, "user_id": addr.user_id, "fullName": addr.fullName, "address": addr.address,
            "city": addr.city, "state": addr.state, "postalCode": addr.postalCode, "country": addr.country,
            "phone": addr.phone, "isDefault": addr.isDefault}

async def delete_address(db: AsyncSession, user_id: str, address_id: str) -> bool:
    result = await db.execute(select(AddressModel).where(AddressModel.id == address_id, AddressModel.user_id == user_id))
    addr = result.scalar_one_or_none()
    if not addr:
        return False
    await db.delete(addr)
    await db.commit()
    return True

async def get_cards(db: AsyncSession, user_id: str) -> List[dict]:
    result = await db.execute(select(CardModel).where(CardModel.user_id == user_id))
    return [{"id": c.id, "user_id": c.user_id, "cardNumber": c.cardNumber, "lastFour": c.lastFour,
             "cardholderName": c.cardholderName, "expiry": c.expiry, "brand": c.brand,
             "isDefault": c.isDefault} for c in result.scalars().all()]

async def create_card(db: AsyncSession, user_id: str, card_in: CardCreate) -> dict:
    if card_in.isDefault:
        result = await db.execute(select(CardModel).where(CardModel.user_id == user_id, CardModel.isDefault == True))
        for existing in result.scalars().all():
            existing.isDefault = False
    card = CardModel(user_id=user_id, **card_in.model_dump())
    db.add(card)
    await db.commit()
    await db.refresh(card)
    return {"id": card.id, "user_id": card.user_id, "cardNumber": card.cardNumber, "lastFour": card.lastFour,
            "cardholderName": card.cardholderName, "expiry": card.expiry, "brand": card.brand,
            "isDefault": card.isDefault}

async def update_card(db: AsyncSession, user_id: str, card_id: str, updates: dict) -> Optional[dict]:
    result = await db.execute(select(CardModel).where(CardModel.id == card_id, CardModel.user_id == user_id))
    card = result.scalar_one_or_none()
    if not card:
        return None
    if updates.get("isDefault"):
        result = await db.execute(select(CardModel).where(CardModel.user_id == user_id, CardModel.isDefault == True))
        for existing in result.scalars().all():
            existing.isDefault = False
    for key, value in updates.items():
        setattr(card, key, value)
    await db.commit()
    await db.refresh(card)
    return {"id": card.id, "user_id": card.user_id, "cardNumber": card.cardNumber, "lastFour": card.lastFour,
            "cardholderName": card.cardholderName, "expiry": card.expiry, "brand": card.brand,
            "isDefault": card.isDefault}

async def delete_card(db: AsyncSession, user_id: str, card_id: str) -> bool:
    result = await db.execute(select(CardModel).where(CardModel.id == card_id, CardModel.user_id == user_id))
    card = result.scalar_one_or_none()
    if not card:
        return False
    await db.delete(card)
    await db.commit()
    return True

async def get_user_orders(db: AsyncSession, user_id: str) -> List[dict]:
    result = await db.execute(select(OrderModel).where(OrderModel.user_id == user_id).order_by(OrderModel.createdAt.desc()))
    return [{"id": o.id, "user_id": o.user_id, "items": o.items, "shippingAddress": o.shippingAddress,
             "total": o.total, "status": o.status, "createdAt": o.createdAt} for o in result.scalars().all()]

async def create_order(db: AsyncSession, user_id: str, order_data: dict) -> dict:
    order = OrderModel(user_id=user_id, items=order_data["items"], shippingAddress=order_data["shippingAddress"],
                       total=order_data["total"], status="pending",
                        createdAt=datetime.now(timezone.utc).isoformat())
    db.add(order)
    await db.commit()
    await db.refresh(order)
    return {"id": order.id, "user_id": order.user_id, "items": order.items, "shippingAddress": order.shippingAddress,
            "total": order.total, "status": order.status, "createdAt": order.createdAt}

async def delete_order(db: AsyncSession, user_id: str, order_id: str) -> bool:
    result = await db.execute(select(OrderModel).where(OrderModel.id == order_id, OrderModel.user_id == user_id))
    order = result.scalar_one_or_none()
    if not order:
        return False
    await db.delete(order)
    await db.commit()
    return True

async def get_order_by_id(db: AsyncSession, user_id: str, order_id: str) -> Optional[dict]:
    result = await db.execute(select(OrderModel).where(OrderModel.id == order_id, OrderModel.user_id == user_id))
    order = result.scalar_one_or_none()
    if not order:
        return None
    return {"id": order.id, "user_id": order.user_id, "items": order.items, "shippingAddress": order.shippingAddress,
            "total": order.total, "status": order.status, "createdAt": order.createdAt}

async def get_cart(db: AsyncSession, user_id: str) -> list[dict]:
    result = await db.execute(
        select(CartItemModel).where(CartItemModel.user_id == user_id)
    )
    return [
        {
            "id": item.id,
            "product_id": item.product_id,
            "product_data": item.product_data,
            "quantity": item.quantity,
        }
        for item in result.scalars().all()
    ]

async def add_cart_item(db: AsyncSession, user_id: str, product_data: dict, quantity: int) -> dict:
    product_id = product_data["id"]
    existing_result = await db.execute(
        select(CartItemModel).where(
            CartItemModel.user_id == user_id,
            CartItemModel.product_id == product_id,
        )
    )
    existing = existing_result.scalar_one_or_none()
    if existing:
        existing.quantity += quantity
        await db.commit()
        await db.refresh(existing)
        return {
            "id": existing.id,
            "product_id": existing.product_id,
            "product_data": existing.product_data,
            "quantity": existing.quantity,
        }
    item = CartItemModel(
        user_id=user_id,
        product_id=product_id,
        product_data=product_data,
        quantity=quantity,
    )
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return {
        "id": item.id,
        "product_id": item.product_id,
        "product_data": item.product_data,
        "quantity": item.quantity,
    }

async def update_cart_item_quantity(db: AsyncSession, user_id: str, product_id: int, quantity: int) -> Optional[dict]:
    if quantity < 1:
        await remove_cart_item(db, user_id, product_id)
        return None
    result = await db.execute(
        select(CartItemModel).where(
            CartItemModel.user_id == user_id,
            CartItemModel.product_id == product_id,
        )
    )
    item = result.scalar_one_or_none()
    if not item:
        return None
    item.quantity = quantity
    await db.commit()
    await db.refresh(item)
    return {
        "id": item.id,
        "product_id": item.product_id,
        "product_data": item.product_data,
        "quantity": item.quantity,
    }

async def remove_cart_item(db: AsyncSession, user_id: str, product_id: int) -> bool:
    result = await db.execute(
        select(CartItemModel).where(
            CartItemModel.user_id == user_id,
            CartItemModel.product_id == product_id,
        )
    )
    item = result.scalar_one_or_none()
    if not item:
        return False
    await db.delete(item)
    await db.commit()
    return True

async def clear_cart(db: AsyncSession, user_id: str) -> None:
    await db.execute(
        delete(CartItemModel).where(CartItemModel.user_id == user_id)
    )
    await db.commit()
