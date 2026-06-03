from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession

from core.security import verify_password, get_password_hash, create_access_token
from core.database import get_db
from core.deps import get_current_user
from schemas import User, UserCreate, Token, UpdateName, Address, AddressCreate, Card, CardCreate
from services import db_service

router = APIRouter(tags=["users"])

@router.post("/token", response_model=Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: AsyncSession = Depends(get_db)):
    try:
        user = await db_service.get_user_by_email(db, form_data.username)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service temporarily unavailable. Please try again.",
        )
    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(subject=user["email"])
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/register", response_model=User)
async def register_user(user_in: UserCreate, db: AsyncSession = Depends(get_db)):
    user = await db_service.get_user_by_email(db, user_in.email)
    if user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already exists"
        )
    hashed_pw = get_password_hash(user_in.password)
    new_user = await db_service.create_user(db, user_in, hashed_pw)
    return new_user

@router.get("/users/me", response_model=User)
async def read_users_me(current_user: dict = Depends(get_current_user)):
    return current_user

@router.put("/users/me", response_model=User)
async def update_users_me(body: UpdateName, current_user: dict = Depends(get_current_user),
                          db: AsyncSession = Depends(get_db)):
    updated = await db_service.update_user_name(db, current_user["id"], body.name)
    if not updated:
        raise HTTPException(status_code=404, detail="User not found")
    return updated

@router.get("/addresses", response_model=List[Address])
async def list_addresses(current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await db_service.get_addresses(db, current_user["id"])

@router.post("/addresses", response_model=Address, status_code=status.HTTP_201_CREATED)
async def create_address(addr_in: AddressCreate, current_user: dict = Depends(get_current_user),
                         db: AsyncSession = Depends(get_db)):
    return await db_service.create_address(db, current_user["id"], addr_in)

@router.put("/addresses/{address_id}", response_model=Address)
async def update_address(address_id: str, addr_in: AddressCreate,
                         current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    updated = await db_service.update_address(db, current_user["id"], address_id, addr_in.model_dump())
    if not updated:
        raise HTTPException(status_code=404, detail="Address not found")
    return updated

@router.delete("/addresses/{address_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_address(address_id: str, current_user: dict = Depends(get_current_user),
                         db: AsyncSession = Depends(get_db)):
    deleted = await db_service.delete_address(db, current_user["id"], address_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Address not found")

@router.get("/cards", response_model=List[Card])
async def list_cards(current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await db_service.get_cards(db, current_user["id"])

@router.post("/cards", response_model=Card, status_code=status.HTTP_201_CREATED)
async def create_card(card_in: CardCreate, current_user: dict = Depends(get_current_user),
                      db: AsyncSession = Depends(get_db)):
    return await db_service.create_card(db, current_user["id"], card_in)

@router.put("/cards/{card_id}", response_model=Card)
async def update_card(card_id: str, card_in: CardCreate, current_user: dict = Depends(get_current_user),
                      db: AsyncSession = Depends(get_db)):
    updated = await db_service.update_card(db, current_user["id"], card_id, card_in.model_dump())
    if not updated:
        raise HTTPException(status_code=404, detail="Card not found")
    return updated

@router.delete("/cards/{card_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_card(card_id: str, current_user: dict = Depends(get_current_user),
                      db: AsyncSession = Depends(get_db)):
    deleted = await db_service.delete_card(db, current_user["id"], card_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Card not found")
