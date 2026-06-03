import asyncio
import httpx
from typing import List, Optional, Dict, Any
from core.config import settings
from schemas import Product, ProductRating

HTTP_TIMEOUT = httpx.Timeout(connect=10.0, read=15.0, write=5.0, pool=5.0)
MAX_RETRIES = 2

async def fetch_with_retry(url: str, retries: int = MAX_RETRIES) -> httpx.Response:
    last_exc = None
    for attempt in range(retries + 1):
        try:
            async with httpx.AsyncClient(timeout=HTTP_TIMEOUT) as client:
                response = await client.get(url)
                response.raise_for_status()
                return response
        except (httpx.ConnectTimeout, httpx.ReadTimeout, httpx.ConnectError) as exc:
            last_exc = exc
            if attempt < retries:
                await asyncio.sleep(1 * (attempt + 1))
    raise last_exc

async def fetch_products_from_dummy(skip: int = 0, limit: int = 12) -> Dict[str, Any]:
    response = await fetch_with_retry(f"{settings.DUMMY_JSON_URL}/products?limit={limit}&skip={skip}")
    return response.json()

def transform_dummy_product(p: dict) -> Product:
    return Product(
        id=p["id"],
        title=p["title"],
        price=p["price"],
        description=p["description"],
        category=p["category"],
        image=p.get("thumbnail") or p["images"][0],
        rating=ProductRating(
            rate=p.get("rating", 0.0),
            count=100
        )
    )

async def get_all_products(skip: int = 0, limit: int = 12) -> Dict[str, Any]:
    data = await fetch_products_from_dummy(skip, limit)
    products = [transform_dummy_product(p) for p in data["products"]]
    return {
        "products": products,
        "total": data.get("total", len(products)),
        "skip": skip,
        "limit": limit,
    }

async def get_product_by_id(product_id: int) -> Optional[Product]:
    try:
        response = await fetch_with_retry(f"{settings.DUMMY_JSON_URL}/products/{product_id}")
        return transform_dummy_product(response.json())
    except httpx.HTTPStatusError as e:
        if e.response.status_code == 404:
            return None
        raise

async def get_categories() -> List[str]:
    response = await fetch_with_retry(f"{settings.DUMMY_JSON_URL}/products/categories")
    data = response.json()
    if data and isinstance(data[0], dict):
        return [c["name"] for c in data]
    return data

async def get_products_by_category(category: str, skip: int = 0, limit: int = 12) -> Dict[str, Any]:
    response = await fetch_with_retry(f"{settings.DUMMY_JSON_URL}/products/category/{category}?limit={limit}&skip={skip}")
    data = response.json()
    products = [transform_dummy_product(p) for p in data["products"]]
    return {
        "products": products,
        "total": data.get("total", len(products)),
        "skip": skip,
        "limit": limit,
    }
