from typing import List
from fastapi import APIRouter
from ..database import db
from ..schemas import BaseColorOption, Design3D, Product

router = APIRouter(prefix="/api", tags=["Catálogo & Diseño 3D"])


@router.get("/products", response_model=List[Product])
def list_products() -> List[Product]:
    return db.products


@router.get("/designs", response_model=List[Design3D])
def list_designs() -> List[Design3D]:
    return db.designs


@router.get("/colors", response_model=List[BaseColorOption])
def list_colors() -> List[BaseColorOption]:
    return db.base_colors
