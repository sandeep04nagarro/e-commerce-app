# Admin Panel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full admin panel with dashboard, order management, product CRUD, and user management.

**Architecture:** Grouped `/admin/*` routes in Next.js + `/admin/*` endpoints in FastAPI. Role-based access via JWT + new `require_admin` middleware. Same DB, same auth, same deploy.

**Tech Stack:** Next.js 16, FastAPI, PostgreSQL (Neon), async SQLAlchemy, Tailwind v4, shadcn/ui

---

## File Structure

### Backend files:
- **Modify:** `backend/models.py` — add `role` to User, add `active` to User, add Product model
- **Modify:** `backend/schemas.py` — add ProductCreate/Update/Response, OrderStatusUpdate, DashboardStats, UserUpdate schemas
- **Modify:** `backend/core/security.py` — add `require_admin` dependency
- **Create:** `backend/services/admin_service.py` — admin-specific DB queries
- **Create:** `backend/routers/admin.py` — all admin API endpoints
- **Modify:** `backend/main.py` — register admin router
- **Modify:** `backend/core/database.py` — seed admin user + seed products from DummyJSON

### Frontend files:
- **Modify:** `lib/types.ts` — add AdminProduct, AdminUser, DashboardStats, OrderStatus types
- **Modify:** `lib/api.ts` — add admin API client functions
- **Modify:** `lib/store/useAuthStore.ts` — add `role` to auth state
- **Modify:** `proxy.ts` — add `/admin/*` route protection
- **Create:** `app/admin/layout.tsx` — admin layout with sidebar + header
- **Create:** `app/admin/page.tsx` — dashboard page
- **Create:** `app/admin/orders/page.tsx` — order management page
- **Create:** `app/admin/products/page.tsx` — product management page
- **Create:** `app/admin/users/page.tsx` — user management page
- **Create:** `components/admin/AdminSidebar.tsx` — left navigation
- **Create:** `components/admin/AdminHeader.tsx` — top bar
- **Create:** `components/admin/StatsCard.tsx` — stat display card
- **Create:** `components/admin/DataTable.tsx` — reusable table
- **Create:** `components/admin/OrderStatusBadge.tsx` — status badge

---

### Task 1: Backend — Add role & active fields to User model, add Product model

**Files:**
- Modify: `backend/models.py`

- [ ] **Add role and active fields to User, add Product model**

  In `backend/models.py`:

  a) Add `role` and `active` columns to the `User` class:
  ```python
  # After hashed_password line:
  role = Column(String, default="customer")    # "customer" | "admin"
  active = Column(Boolean, default=True)
  ```

  b) Add new `AdminProduct` model class (after the `User` class):
  ```python
  import uuid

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
  ```

- [ ] **Commit**

  ```bash
  git add backend/models.py
  git commit -m "feat: add role/active to User, add Product model"
  ```

---

### Task 2: Backend — Add admin schemas

**Files:**
- Modify: `backend/schemas.py`

- [ ] **Add Product, DashboardStats, OrderStatusUpdate schemas**

  In `backend/schemas.py`, add:

  ```python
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
      status: str  # "processing" | "shipped" | "delivered"

  class DashboardStats(BaseModel):
      total_revenue: float
      total_orders: int
      total_products: int
      total_users: int
      recent_orders: list[OrderResponse]
      revenue_last_7_days: list[dict]  # [{"date": "...", "revenue": 0.0}]

  class UserStatusUpdate(BaseModel):
      active: bool

  class AdminUserResponse(BaseModel):
      id: str
      email: str
      name: str
      role: str
      active: bool
      created_at: str
      orders_count: int
  ```

- [ ] **Commit**

  ```bash
  git add backend/schemas.py
  git commit -m "feat: add admin schemas"
  ```

---

### Task 3: Backend — Add `require_admin` dependency

**Files:**
- Create: `backend/core/admin_auth.py`

- [ ] **Create require_admin dependency**

  Create `backend/core/admin_auth.py`:
  ```python
  from fastapi import Depends, HTTPException, status
  from backend.main import get_current_user

  async def require_admin(current_user: dict = Depends(get_current_user)):
      if current_user.get("role") != "admin":
          raise HTTPException(status_code=403, detail="Admin access required")
      if not current_user.get("active", True):
          raise HTTPException(status_code=403, detail="Account has been suspended")
      return current_user
  ```

- [ ] **Commit**

  ```bash
  git add backend/core/security.py
  git commit -m "feat: add require_admin dependency"
  ```

---

### Task 4: Backend — Create admin_service.py

**Files:**
- Create: `backend/services/admin_service.py`

- [ ] **Create admin_service.py with all admin DB queries**

  ```python
  import uuid
  from datetime import datetime, timedelta, timezone
  from sqlalchemy import select, func
  from sqlalchemy.ext.asyncio import AsyncSession

  from ..models import User as UserModel, Order as OrderModel, AdminProduct as ProductModel
  from ..schemas import ProductCreate, ProductUpdate, OrderStatusUpdate, UserStatusUpdate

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
      count_result = await db.execute(select(func.count(OrderModel.id)))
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
  ```

- [ ] **Commit**

  ```bash
  git add backend/services/admin_service.py
  git commit -m "feat: add admin service with queries"
  ```

---

### Task 5: Backend — Create admin router with all admin endpoints

**Files:**
- Create: `backend/routers/admin.py`

- [ ] **Create admin router with all endpoints**

  ```python
  from fastapi import APIRouter, Depends, HTTPException
  from sqlalchemy.ext.asyncio import AsyncSession
  from ..core.database import get_db
  from ..core.admin_auth import require_admin
  from ..schemas import ProductCreate, ProductUpdate, OrderStatusUpdate, UserStatusUpdate
  from ..services import admin_service

  router = APIRouter(prefix="/admin", tags=["admin"])

  @router.get("/stats")
  async def get_stats(admin: dict = Depends(require_admin), db: AsyncSession = Depends(get_db)):
      return await admin_service.get_dashboard_stats(db)

  @router.get("/orders")
  async def list_orders(page: int = 1, limit: int = 20, status: str = None, search: str = None,
                        admin: dict = Depends(require_admin), db: AsyncSession = Depends(get_db)):
      return await admin_service.get_all_orders(db, status=status, search=search, page=page, limit=limit)

  @router.patch("/orders/{order_id}/status")
  async def update_status(order_id: str, body: OrderStatusUpdate,
                          admin: dict = Depends(require_admin), db: AsyncSession = Depends(get_db)):
      result = await admin_service.update_order_status(db, order_id, body)
      if not result:
          raise HTTPException(404, "Order not found")
      return result

  @router.get("/products")
  async def list_products(page: int = 1, limit: int = 20,
                          admin: dict = Depends(require_admin), db: AsyncSession = Depends(get_db)):
      return await admin_service.get_all_products(db, page=page, limit=limit)

  @router.post("/products")
  async def create_product(body: ProductCreate,
                           admin: dict = Depends(require_admin), db: AsyncSession = Depends(get_db)):
      return await admin_service.create_product(db, body, admin["id"])

  @router.put("/products/{product_id}")
  async def update_product(product_id: str, body: ProductUpdate,
                           admin: dict = Depends(require_admin), db: AsyncSession = Depends(get_db)):
      result = await admin_service.update_product(db, product_id, body)
      if not result:
          raise HTTPException(404, "Product not found")
      return result

  @router.delete("/products/{product_id}")
  async def delete_product(product_id: str,
                           admin: dict = Depends(require_admin), db: AsyncSession = Depends(get_db)):
      result = await admin_service.delete_product(db, product_id)
      if not result:
          raise HTTPException(404, "Product not found")
      return {"ok": True}

  @router.get("/users")
  async def list_users(page: int = 1, limit: int = 20,
                       admin: dict = Depends(require_admin), db: AsyncSession = Depends(get_db)):
      return await admin_service.get_all_users(db, page=page, limit=limit)

  @router.patch("/users/{user_id}/status")
  async def update_user_status(user_id: str, body: UserStatusUpdate,
                               admin: dict = Depends(require_admin), db: AsyncSession = Depends(get_db)):
      result = await admin_service.update_user_status(db, user_id, body)
      if not result:
          raise HTTPException(404, "User not found")
      return result

  @router.post("/seed/products")
  async def seed_products(admin: dict = Depends(require_admin), db: AsyncSession = Depends(get_db)):
      import httpx
      async with httpx.AsyncClient() as client:
          resp = await client.get("https://dummyjson.com/products?limit=30")
          data = resp.json()
          created = []
          for item in data["products"]:
              product = await admin_service.create_product(db, ProductCreate(
                  title=item["title"],
                  description=item["description"],
                  price=float(item["price"]),
                  category=item["category"],
                  image=item["thumbnail"],
                  stock=item.get("stock", 0)
              ), admin["id"])
              created.append(product)
          return {"ok": True, "count": len(created)}
  ```

- [ ] **Commit**

  ```bash
  git add backend/routers/admin.py
  git commit -m "feat: add admin API router"
  ```

---

### Task 6: Backend — Register admin router, seed admin user

**Files:**
- Modify: `backend/main.py`

- [ ] **Register admin router and seed admin user in main.py**

  a) Add the admin router import and registration near the top of `main.py` (after existing imports):
  ```python
  from .routers import admin as admin_router
  # ...
  app.include_router(admin_router.router)
  ```

  b) In the `startup` event handler, after the demo user creation block (around line 51), add:
  ```python
  # Promote sandeep@mail.com to admin
  from .models import User as UserModel
  from sqlalchemy import select
  async for admin_db in get_db():
      try:
          result = await admin_db.execute(select(UserModel).where(UserModel.email == "sandeep@mail.com"))
          user = result.scalar_one_or_none()
          if user:
              user.role = "admin"
              user.active = True
              await admin_db.commit()
      finally:
          await admin_db.close()
      break
  ```

- [ ] **Commit**

  ```bash
  git add backend/main.py
  git commit -m "feat: register admin router, seed admin user"
  ```

---

### Task 7: Frontend — Add admin types to types.ts

**Files:**
- Modify: `lib/types.ts`

- [ ] **Add admin type definitions**

  In `lib/types.ts`, add:
  ```typescript
  export interface AdminProduct {
    id: string;
    title: string;
    description: string;
    price: number;
    category: string;
    image: string;
    stock: number;
    created_by: string;
    created_at: string;
  }

  export interface AdminUser {
    id: string;
    email: string;
    name: string;
    role: "customer" | "admin";
    active: boolean;
    created_at: string;
    orders_count: number;
  }

  export interface DashboardStats {
    total_revenue: number;
    total_orders: number;
    total_products: number;
    total_users: number;
    recent_orders: Order[];
    revenue_last_7_days: { date: string; revenue: number }[];
  }

  export type OrderStatus = "pending" | "processing" | "shipped" | "delivered";
  ```

- [ ] **Commit**

  ```bash
  git add lib/types.ts
  git commit -m "feat: add admin type definitions"
  ```

---

### Task 8: Frontend — Add admin API client functions

**Files:**
- Modify: `lib/api.ts`

- [ ] **Add admin API functions**

  In `lib/api.ts`, add:
  ```typescript
  // Admin API
  export const apiGetDashboardStats = (): Promise<DashboardStats> =>
    apiFetch("/admin/stats");

  export const apiGetAdminOrders = (params?: { status?: string; search?: string; page?: number; limit?: number }) => {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.search) qs.set("search", params.search);
    if (params?.page) qs.set("page", String(params.page));
    if (params?.limit) qs.set("limit", String(params.limit));
    return apiFetch(`/admin/orders?${qs}`);
  };

  export const apiUpdateOrderStatus = (orderId: string, status: string) =>
    apiFetch(`/admin/orders/${orderId}/status`, { method: "PATCH", body: { status } });

  export const apiGetAdminProducts = (params?: { page?: number; limit?: number }) => {
    const qs = new URLSearchParams();
    if (params?.page) qs.set("page", String(params.page));
    if (params?.limit) qs.set("limit", String(params.limit));
    return apiFetch(`/admin/products?${qs}`);
  };

  export const apiCreateProduct = (data: Omit<AdminProduct, "id" | "created_by" | "created_at">) =>
    apiFetch("/admin/products", { method: "POST", body: data });

  export const apiUpdateProduct = (id: string, data: Partial<AdminProduct>) =>
    apiFetch(`/admin/products/${id}`, { method: "PUT", body: data });

  export const apiDeleteProduct = (id: string) =>
    apiFetch(`/admin/products/${id}`, { method: "DELETE" });

  export const apiGetAdminUsers = (params?: { page?: number; limit?: number }) =>
    apiFetch(`/admin/users?${new URLSearchParams({ page: String(params?.page || 1), limit: String(params?.limit || 20) })}`);

  export const apiUpdateUserStatus = (userId: string, active: boolean) =>
    apiFetch(`/admin/users/${userId}/status`, { method: "PATCH", body: { active } });

  export const apiSeedProducts = () =>
    apiFetch("/admin/seed/products", { method: "POST" });
  ```

- [ ] **Commit**

  ```bash
  git add lib/api.ts
  git commit -m "feat: add admin API client functions"
  ```

---

### Task 9: Frontend — Add role to auth store

**Files:**
- Modify: `lib/store/useAuthStore.ts`

- [ ] **Add role field to auth state**

  In `lib/store/useAuthStore.ts`, add `role: string | null` to the state type and `role` to the `user` object returned from login/profile. The backend `GET /users/me` already returns user data — ensure the response includes `role`.

- [ ] **Commit**

  ```bash
  git add lib/store/useAuthStore.ts
  git commit -m "feat: add role to auth store"
  ```

---

### Task 10: Frontend — Admin route protection in middleware

**Files:**
- Modify: `proxy.ts`

- [ ] **Add admin to protected routes and matcher**

  In `proxy.ts`:
  a) Add `'/admin'` to the `protectedRoutes` array
  b) Add `'/admin/:path*'` to the `config.matcher` array

  The middleware handles authentication (redirects to login if not logged in). Role checking is done client-side in the admin layout (redirects non-admins to `/` with an error). Backend also enforces admin role via `require_admin`.

- [ ] **Commit**

  ```bash
  git add proxy.ts
  git commit -m "feat: add admin route protection in middleware"
  ```

---

### Task 11: Frontend — Admin layout with sidebar

**Files:**
- Create: `components/admin/AdminSidebar.tsx`
- Create: `components/admin/AdminHeader.tsx`
- Create: `app/admin/layout.tsx`

- [ ] **Create AdminSidebar component**

  ```tsx
  "use client";
  import Link from "next/link";
  import { usePathname } from "next/navigation";
  import { LayoutDashboard, ShoppingBag, Package, Users } from "lucide-react";

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/users", label: "Users", icon: Users },
  ];

  export function AdminSidebar() {
    const pathname = usePathname();
    return (
      <aside className="w-64 border-r bg-card min-h-screen p-4">
        <div className="text-xl font-bold mb-8 px-2">⚡ Admin</div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
    );
  }
  ```

- [ ] **Create AdminHeader component**

  ```tsx
  import Link from "next/link";
  import { ArrowLeft } from "lucide-react";
  import { useAuthStore } from "@/lib/store/useAuthStore";

  export function AdminHeader() {
    const user = useAuthStore((s) => s.user);
    return (
      <header className="h-14 border-b bg-card px-6 flex items-center justify-between">
        <Link href="/" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Store
        </Link>
        <span className="text-sm text-muted-foreground">{user?.email}</span>
      </header>
    );
  }
  ```

- [ ] **Create admin layout**

  ```tsx
  import { AdminSidebar } from "@/components/admin/AdminSidebar";
  import { AdminHeader } from "@/components/admin/AdminHeader";

  export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
      <div className="flex min-h-screen">
        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          <AdminHeader />
          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    );
  }
  ```

- [ ] **Commit**

  ```bash
  git add components/admin/AdminSidebar.tsx components/admin/AdminHeader.tsx app/admin/layout.tsx
  git commit -m "feat: add admin layout with sidebar"
  ```

---

### Task 12: Frontend — Dashboard page

**Files:**
- Create: `components/admin/StatsCard.tsx`
- Create: `app/admin/page.tsx`

- [ ] **Create StatsCard component**

  ```tsx
  import { TrendingUp, TrendingDown } from "lucide-react";

  interface StatsCardProps {
    title: string;
    value: string | number;
    trend?: { value: string; positive: boolean };
    icon?: React.ReactNode;
  }

  export function StatsCard({ title, value, trend, icon }: StatsCardProps) {
    return (
      <div className="rounded-xl border bg-card p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{title}</p>
          {icon && <div className="text-muted-foreground">{icon}</div>}
        </div>
        <p className="text-2xl font-bold mt-2">{value}</p>
        {trend && (
          <p className={`text-xs mt-1 flex items-center gap-1 ${trend.positive ? "text-green-600" : "text-red-600"}`}>
            {trend.positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {trend.value}
          </p>
        )}
      </div>
    );
  }
  ```

- [ ] **Create dashboard page**

  ```tsx
  "use client";
  import { useEffect, useState } from "react";
  import { DollarSign, ShoppingBag, Package, Users } from "lucide-react";
  import { StatsCard } from "@/components/admin/StatsCard";
  import { apiGetDashboardStats } from "@/lib/api";
  import type { DashboardStats } from "@/lib/types";

  export default function AdminDashboard() {
    const [stats, setStats] = useState<DashboardStats | null>(null);

    useEffect(() => {
      apiGetDashboardStats().then(setStats);
    }, []);

    if (!stats) return <div className="p-8 text-center text-muted-foreground">Loading...</div>;

    return (
      <div>
        <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatsCard title="Revenue" value={`$${stats.total_revenue.toLocaleString()}`} icon={<DollarSign className="h-5 w-5" />} />
          <StatsCard title="Orders" value={stats.total_orders} icon={<ShoppingBag className="h-5 w-5" />} />
          <StatsCard title="Products" value={stats.total_products} icon={<Package className="h-5 w-5" />} />
          <StatsCard title="Users" value={stats.total_users} icon={<Users className="h-5 w-5" />} />
        </div>

        {/* Revenue chart (SVG bars) */}
        <div className="rounded-xl border bg-card p-6 mb-8">
          <h2 className="font-semibold mb-4">Revenue (Last 7 Days)</h2>
          <div className="flex items-end gap-2 h-40">
            {stats.revenue_last_7_days.map((day) => (
              <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full bg-primary rounded-t-md transition-all hover:opacity-80"
                  style={{ height: `${Math.max((day.revenue / Math.max(...stats.revenue_last_7_days.map(d => d.revenue))) * 100, 5)}%` }}
                />
                <span className="text-xs text-muted-foreground">{new Date(day.date).toLocaleDateString("en-US", { weekday: "short" })}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent orders */}
        <div className="rounded-xl border bg-card p-6">
          <h2 className="font-semibold mb-4">Recent Orders</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground border-b">
                <th className="pb-3 font-medium">Order</th>
                <th className="pb-3 font-medium">Total</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent_orders.map((order) => (
                <tr key={order.id} className="border-b last:border-0">
                  <td className="py-3">{order.id}</td>
                  <td className="py-3">${order.total.toFixed(2)}</td>
                  <td className="py-3">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                      order.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                      order.status === "processing" ? "bg-blue-100 text-blue-800" :
                      order.status === "shipped" ? "bg-purple-100 text-purple-800" :
                      "bg-green-100 text-green-800"
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3">{new Date(order.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
  ```

- [ ] **Commit**

  ```bash
  git add components/admin/StatsCard.tsx app/admin/page.tsx
  git commit -m "feat: add admin dashboard with stats and chart"
  ```

---

### Task 13: Frontend — Orders management page

**Files:**
- Create: `components/admin/OrderStatusBadge.tsx`
- Create: `app/admin/orders/page.tsx`

- [ ] **Create OrderStatusBadge component**

  ```tsx
  const statusStyles: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    processing: "bg-blue-100 text-blue-800",
    shipped: "bg-purple-100 text-purple-800",
    delivered: "bg-green-100 text-green-800",
  };

  export function OrderStatusBadge({ status }: { status: string }) {
    return (
      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusStyles[status] || "bg-gray-100 text-gray-800"}`}>
        {status}
      </span>
    );
  }
  ```

- [ ] **Create orders management page with status update dropdown**

  ```tsx
  "use client";
  import { useEffect, useState } from "react";
  import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";
  import { apiGetAdminOrders, apiUpdateOrderStatus } from "@/lib/api";
  import type { Order } from "@/lib/types";

  const statuses = ["pending", "processing", "shipped", "delivered"];

  export default function AdminOrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [filter, setFilter] = useState("");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const load = () => {
      apiGetAdminOrders({ status: filter || undefined, search: search || undefined, page }).then((data) => {
        setOrders(data.orders || data);
      });
    };

    useEffect(() => { load(); }, [filter, search, page]);

    const updateStatus = async (orderId: string, status: string) => {
      await apiUpdateOrderStatus(orderId, status);
      load();
    };

    return (
      <div>
        <h1 className="text-2xl font-bold mb-6">Orders</h1>
        <div className="flex gap-4 mb-6">
          <select className="border rounded-md px-3 py-2 text-sm" value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <input
            className="border rounded-md px-3 py-2 text-sm flex-1 max-w-xs"
            placeholder="Search by order ID or customer..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className="rounded-xl border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground border-b">
                <th className="p-4 font-medium">Order ID</th>
                <th className="p-4 font-medium">Total</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b last:border-0 hover:bg-muted/50">
                  <td className="p-4 font-mono text-xs">{order.id}</td>
                  <td className="p-4">${order.total.toFixed(2)}</td>
                  <td className="p-4"><OrderStatusBadge status={order.status} /></td>
                  <td className="p-4">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="p-4">
                    <select
                      className="border rounded px-2 py-1 text-xs"
                      value={order.status}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                    >
                      {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
  ```

- [ ] **Commit**

  ```bash
  git add components/admin/OrderStatusBadge.tsx app/admin/orders/page.tsx
  git commit -m "feat: add admin orders management page"
  ```

---

### Task 14: Frontend — Products management page

**Files:**
- Create: `app/admin/products/page.tsx`

- [ ] **Create products management page with CRUD dialogs**

  ```tsx
  "use client";
  import { useEffect, useState } from "react";
  import { Plus, Pencil, Trash2 } from "lucide-react";
  import { apiGetAdminProducts, apiCreateProduct, apiUpdateProduct, apiDeleteProduct, apiSeedProducts } from "@/lib/api";
  import type { AdminProduct } from "@/lib/types";
  import { Button } from "@/components/ui/button";
  import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
  import { Input } from "@/components/ui/input";
  import { Textarea } from "@/components/ui/textarea";
  import { Label } from "@/components/ui/label";

  export default function AdminProductsPage() {
    const [products, setProducts] = useState<AdminProduct[]>([]);
    const [editing, setEditing] = useState<AdminProduct | null>(null);
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({ title: "", description: "", price: 0, category: "", image: "", stock: 0 });

    const load = () => apiGetAdminProducts().then((data) => setProducts(data.products || data));

    useEffect(() => { load(); }, []);

    const save = async () => {
      if (editing) {
        await apiUpdateProduct(editing.id, form);
      } else {
        await apiCreateProduct(form);
      }
      setOpen(false);
      setEditing(null);
      setForm({ title: "", description: "", price: 0, category: "", image: "", stock: 0 });
      load();
    };

    const remove = async (id: string) => {
      if (confirm("Delete this product?")) {
        await apiDeleteProduct(id);
        load();
      }
    };

    const seed = async () => {
      await apiSeedProducts();
      load();
    };

    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Products</h1>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={seed}>Seed from DummyJSON</Button>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button size="sm" onClick={() => { setEditing(null); setForm({ title: "", description: "", price: 0, category: "", image: "", stock: 0 }); }}>
                  <Plus className="h-4 w-4 mr-1" /> Add Product
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} Product</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
                  <div><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label>Price</Label><Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></div>
                    <div><Label>Stock</Label><Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></div>
                  </div>
                  <div><Label>Category</Label><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
                  <div><Label>Image URL</Label><Input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} /></div>
                  <Button onClick={save} className="w-full">{editing ? "Update" : "Create"}</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
        <div className="rounded-xl border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground border-b">
                <th className="p-4 font-medium">Image</th>
                <th className="p-4 font-medium">Title</th>
                <th className="p-4 font-medium">Category</th>
                <th className="p-4 font-medium">Price</th>
                <th className="p-4 font-medium">Stock</th>
                <th className="p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b last:border-0 hover:bg-muted/50">
                  <td className="p-4"><img src={product.image} alt="" className="w-10 h-10 rounded object-cover" /></td>
                  <td className="p-4 font-medium">{product.title}</td>
                  <td className="p-4 text-muted-foreground">{product.category}</td>
                  <td className="p-4">${product.price.toFixed(2)}</td>
                  <td className="p-4">{product.stock}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <button onClick={() => { setEditing(product); setForm(product); setOpen(true); }}>
                        <Pencil className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                      </button>
                      <button onClick={() => remove(product.id)}>
                        <Trash2 className="h-4 w-4 text-red-500 hover:text-red-700" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
  ```

- [ ] **Commit**

  ```bash
  git add app/admin/products/page.tsx
  git commit -m "feat: add admin products management page with CRUD"
  ```

---

### Task 15: Frontend — Users management page

**Files:**
- Create: `app/admin/users/page.tsx`

- [ ] **Create users management page with suspend/reactivate toggle**

  ```tsx
  "use client";
  import { useEffect, useState } from "react";
  import { apiGetAdminUsers, apiUpdateUserStatus } from "@/lib/api";
  import type { AdminUser } from "@/lib/types";
  import { Button } from "@/components/ui/button";

  export default function AdminUsersPage() {
    const [users, setUsers] = useState<AdminUser[]>([]);

    const load = () => apiGetAdminUsers().then((data) => setUsers(data.users || data));
    useEffect(() => { load(); }, []);

    const toggleStatus = async (user: AdminUser) => {
      await apiUpdateUserStatus(user.id, !user.active);
      load();
    };

    return (
      <div>
        <h1 className="text-2xl font-bold mb-6">Users</h1>
        <div className="rounded-xl border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground border-b">
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium">Email</th>
                <th className="p-4 font-medium">Role</th>
                <th className="p-4 font-medium">Orders</th>
                <th className="p-4 font-medium">Joined</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b last:border-0 hover:bg-muted/50">
                  <td className="p-4 font-medium">{user.name}</td>
                  <td className="p-4 text-muted-foreground">{user.email}</td>
                  <td className="p-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      user.role === "admin" ? "bg-purple-100 text-purple-800" : "bg-gray-100 text-gray-800"
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4">{user.orders_count}</td>
                  <td className="p-4">{new Date(user.created_at).toLocaleDateString()}</td>
                  <td className="p-4">
                    <span className={`text-xs font-medium ${user.active ? "text-green-600" : "text-red-600"}`}>
                      {user.active ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="p-4">
                    <Button
                      variant={user.active ? "destructive" : "outline"}
                      size="sm"
                      onClick={() => toggleStatus(user)}
                      disabled={user.role === "admin"}
                    >
                      {user.active ? "Suspend" : "Reactivate"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
  ```

- [ ] **Commit**

  ```bash
  git add app/admin/users/page.tsx
  git commit -m "feat: add admin users management page"
  ```

---

### Task 16: Frontend — Build & verify

**Files:**
- All files above

- [ ] **Run build to verify no errors**

  Run: `npm run build`
  Expected: Build succeeds with no errors

- [ ] **Fix any type errors or import issues**

  Review any type mismatches between the API responses and the TypeScript types. Fix them.

- [ ] **Commit any fixes**

  ```bash
  git add -A
  git commit -m "fix: resolve type and import issues from admin panel build"
  ```

---

## Self-Review Checklist

1. **Spec coverage:** Every section in the spec has a corresponding task
2. **No placeholders:** All tasks contain complete code, no TBDs
3. **Type consistency:** Types used across tasks match (AdminProduct, DashboardStats, OrderStatus, etc.)
