from pydantic import BaseModel, EmailStr
from typing import List, Optional, Any, Literal
from datetime import datetime


class ProductRating(BaseModel):
    rate: float
    count: int


class Product(BaseModel):
    id: int
    title: str
    price: float
    description: str
    category: str
    image: str
    rating: ProductRating

    class Config:
        from_attributes = True


class SuggestionProduct(BaseModel):
    id: int
    title: str
    price: float
    image: str


class PaginatedProducts(BaseModel):
    products: List[Product]
    total: int
    skip: int
    limit: int


class UserBase(BaseModel):
    email: EmailStr
    name: str


class UserCreate(UserBase):
    password: str


class User(UserBase):
    id: str
    role: str = "customer"
    active: bool = True

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    email: Optional[str] = None


class CartItemCreate(BaseModel):
    product: Product
    quantity: int = 1


class CartItemUpdate(BaseModel):
    quantity: int


class CartItem(BaseModel):
    id: str = ""
    product: Product
    quantity: int


class ShippingAddress(BaseModel):
    fullName: str
    address: str
    city: str
    postalCode: str
    phone: str


class OrderCreate(BaseModel):
    items: List[CartItem]
    shippingAddress: ShippingAddress
    total: float


class Order(OrderCreate):
    id: str
    user_id: str
    status: str
    createdAt: str

    class Config:
        from_attributes = True


class AddressBase(BaseModel):
    fullName: str
    address: str
    city: str
    state: str = ""
    postalCode: str = ""
    country: str = ""
    phone: str
    isDefault: bool = False


class AddressCreate(AddressBase):
    pass


class Address(AddressBase):
    id: str
    user_id: str

    class Config:
        from_attributes = True


class CardBase(BaseModel):
    cardNumber: str
    lastFour: str
    cardholderName: str
    expiry: str
    brand: str
    isDefault: bool = False


class CardCreate(CardBase):
    pass


class Card(CardBase):
    id: str
    user_id: str

    class Config:
        from_attributes = True


class UpdateName(BaseModel):
    name: str


# Product schemas
class ProductBase(BaseModel):
    title: str
    description: str
    price: float
    category: str
    image: str
    stock: int


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    category: Optional[str] = None
    image: Optional[str] = None
    stock: Optional[int] = None


class ProductResponse(ProductBase):
    id: str
    created_by: Optional[str] = None
    created_at: str


# Admin schemas
class OrderStatusUpdate(BaseModel):
    status: Literal["processing", "shipped", "delivered"]


class DashboardStats(BaseModel):
    total_revenue: float
    total_orders: int
    total_products: int
    total_users: int
    recent_orders: list[dict]
    revenue_last_7_days: list[dict]


class UserStatusUpdate(BaseModel):
    active: bool


class AdminUserResponse(BaseModel):
    id: str
    email: EmailStr
    name: str
    role: str
    active: bool
    created_at: str
    orders_count: int
