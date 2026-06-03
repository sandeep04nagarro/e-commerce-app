from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from core.deps import get_current_user
from schemas import Order, OrderCreate
from services import db_service

router = APIRouter(prefix="/orders", tags=["orders"])

@router.post("", response_model=Order, status_code=status.HTTP_201_CREATED)
async def create_order(order_in: OrderCreate, current_user: dict = Depends(get_current_user),
                       db: AsyncSession = Depends(get_db)):
    order_data = order_in.model_dump()
    order = await db_service.create_order(db, current_user["id"], order_data)
    return order

@router.get("", response_model=List[Order])
async def read_user_orders(current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await db_service.get_user_orders(db, current_user["id"])

@router.get("/{order_id}", response_model=Order)
async def read_order(order_id: str, current_user: dict = Depends(get_current_user),
                     db: AsyncSession = Depends(get_db)):
    order = await db_service.get_order_by_id(db, current_user["id"], order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@router.delete("/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_order(order_id: str, current_user: dict = Depends(get_current_user),
                       db: AsyncSession = Depends(get_db)):
    deleted = await db_service.delete_order(db, current_user["id"], order_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Order not found")
