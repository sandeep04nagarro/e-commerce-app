from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from core.deps import get_current_user
from schemas import CartItem, CartItemCreate, CartItemUpdate, Product
from services import db_service

router = APIRouter(prefix="/cart", tags=["cart"])

@router.get("", response_model=List[CartItem])
async def read_cart(current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    items = await db_service.get_cart(db, current_user["id"])
    return [
        CartItem(id=item["id"], product=Product(**item["product_data"]), quantity=item["quantity"])
        for item in items
    ]

@router.post("/items", response_model=CartItem, status_code=status.HTTP_201_CREATED)
async def add_to_cart(
    cart_in: CartItemCreate,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    item = await db_service.add_cart_item(db, current_user["id"], cart_in.product.model_dump(), cart_in.quantity)
    return CartItem(id=item["id"], product=Product(**item["product_data"]), quantity=item["quantity"])

@router.put("/items/{product_id}", response_model=CartItem)
async def update_cart_item(
    product_id: int,
    cart_in: CartItemUpdate,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    item = await db_service.update_cart_item_quantity(db, current_user["id"], product_id, cart_in.quantity)
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    return CartItem(id=item["id"], product=Product(**item["product_data"]), quantity=item["quantity"])

@router.delete("/items/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_cart_item(
    product_id: int,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    deleted = await db_service.remove_cart_item(db, current_user["id"], product_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Cart item not found")

@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
async def clear_user_cart(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await db_service.clear_cart(db, current_user["id"])
