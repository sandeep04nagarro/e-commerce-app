from fastapi import APIRouter, HTTPException, Query
from typing import List
import httpx

from schemas import Product, SuggestionProduct, PaginatedProducts
from services import product_service

router = APIRouter(prefix="/products", tags=["products"])

@router.get("", response_model=PaginatedProducts)
async def read_products(page: int = Query(1, ge=1), limit: int = Query(12, ge=1, le=100)):
    skip = (page - 1) * limit
    try:
        result = await product_service.get_all_products(skip, limit)
        return result
    except (httpx.ConnectTimeout, httpx.ConnectError, httpx.ReadTimeout) as e:
        raise HTTPException(status_code=503, detail=f"Product service temporarily unavailable: {str(e)}")

@router.get("/categories", response_model=List[str])
async def read_categories():
    try:
        return await product_service.get_categories()
    except (httpx.ConnectTimeout, httpx.ConnectError, httpx.ReadTimeout) as e:
        raise HTTPException(status_code=503, detail=f"Category service temporarily unavailable: {str(e)}")

@router.get("/category/{category}", response_model=PaginatedProducts)
async def read_products_by_category(category: str, page: int = Query(1, ge=1), limit: int = Query(12, ge=1, le=100)):
    skip = (page - 1) * limit
    try:
        result = await product_service.get_products_by_category(category, skip, limit)
        return result
    except (httpx.ConnectTimeout, httpx.ConnectError, httpx.ReadTimeout) as e:
        raise HTTPException(status_code=503, detail=f"Product service temporarily unavailable: {str(e)}")

@router.get("/{product_id}", response_model=Product)
async def read_product(product_id: int):
    try:
        product = await product_service.get_product_by_id(product_id)
    except (httpx.ConnectTimeout, httpx.ConnectError, httpx.ReadTimeout) as e:
        raise HTTPException(status_code=503, detail=f"Product service temporarily unavailable: {str(e)}")
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product
