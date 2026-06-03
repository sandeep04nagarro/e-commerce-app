from fastapi import APIRouter, HTTPException
from typing import List
import httpx

from schemas import Product, SuggestionProduct
from services import product_service

router = APIRouter(prefix="/search", tags=["search"])

def _match_products(products: list, query: str) -> list:
    """Filter products by substring match on title or description."""
    q = query.lower()
    return [p for p in products if q in p.title.lower() or q in p.description.lower()]

@router.get("", response_model=List[Product])
async def search_products(q: str):
    try:
        all_result = await product_service.get_all_products(0, 100)
    except (httpx.ConnectTimeout, httpx.ConnectError, httpx.ReadTimeout) as e:
        raise HTTPException(status_code=503, detail=f"Search service temporarily unavailable: {str(e)}")
    return _match_products(all_result["products"], q)

@router.get("/suggestions", response_model=List[SuggestionProduct])
async def search_suggestions(q: str):
    try:
        all_result = await product_service.get_all_products(0, 100)
    except (httpx.ConnectTimeout, httpx.ConnectError, httpx.ReadTimeout) as e:
        raise HTTPException(status_code=503, detail=f"Search service temporarily unavailable: {str(e)}")
    matched = _match_products(all_result["products"], q)
    return [
        SuggestionProduct(id=p.id, title=p.title, price=p.price, image=p.image)
        for p in matched[:8]
    ]
