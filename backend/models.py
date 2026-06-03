import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, Integer, Float, Text, DateTime, JSON, ForeignKey
from sqlalchemy.orm import relationship
from core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, nullable=False, index=True)
    name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="customer")
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    addresses = relationship("Address", back_populates="user", cascade="all, delete-orphan")
    cards = relationship("Card", back_populates="user", cascade="all, delete-orphan")
    orders = relationship("Order", back_populates="user", cascade="all, delete-orphan")
    cart_items = relationship("CartItem", back_populates="user", cascade="all, delete-orphan")
    admin_products = relationship("AdminProduct", back_populates="creator", cascade="all, delete-orphan")


class AdminProduct(Base):
    __tablename__ = "admin_products"

    id = Column(String, primary_key=True, default=lambda: f"PROD-{uuid.uuid4().hex[:12]}")
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    price = Column(Float, nullable=False)
    category = Column(String, nullable=False)
    image = Column(String, nullable=False)
    stock = Column(Integer, default=0)
    created_by = Column(String, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    creator = relationship("User", back_populates="admin_products")


class Address(Base):
    __tablename__ = "addresses"

    id = Column(String, primary_key=True, default=lambda: f"ADDR-{uuid.uuid4().hex[:12]}")
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    fullName = Column(String, nullable=False)
    address = Column(Text, nullable=False)
    city = Column(String, nullable=False)
    state = Column(String, default="")
    postalCode = Column(String, default="")
    country = Column(String, default="")
    phone = Column(String, nullable=False)
    isDefault = Column(Boolean, default=False)

    user = relationship("User", back_populates="addresses")


class Card(Base):
    __tablename__ = "cards"

    id = Column(String, primary_key=True, default=lambda: f"CARD-{uuid.uuid4().hex[:12]}")
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    cardNumber = Column(String, nullable=False)
    lastFour = Column(String, nullable=False)
    cardholderName = Column(String, nullable=False)
    expiry = Column(String, nullable=False)
    brand = Column(String, nullable=False)
    isDefault = Column(Boolean, default=False)

    user = relationship("User", back_populates="cards")


class Order(Base):
    __tablename__ = "orders"

    id = Column(String, primary_key=True, default=lambda: f"ORD-{uuid.uuid4().hex[:12]}")
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    items = Column(JSON, nullable=False)
    shippingAddress = Column(JSON, nullable=False)
    total = Column(Float, nullable=False)
    status = Column(String, default="pending")
    createdAt = Column(String, default=lambda: datetime.now(timezone.utc).isoformat())

    user = relationship("User", back_populates="orders")


class CartItem(Base):
    __tablename__ = "cart_items"

    id = Column(String, primary_key=True, default=lambda: f"CART-{uuid.uuid4().hex[:12]}")
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, nullable=False)
    product_data = Column(JSON, nullable=False)
    quantity = Column(Integer, nullable=False, default=1)

    user = relationship("User", back_populates="cart_items")
