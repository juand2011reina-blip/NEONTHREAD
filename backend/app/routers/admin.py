import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from ..database import db
from ..schemas import (
    Design3D,
    Design3DCreate,
    Order,
    OrderStatusUpdate,
    Product,
    StockUpdate,
    UserPublic,
)
from ..security import require_admin

router = APIRouter(prefix="/api/admin", tags=["Administración & Inventario"])


@router.patch("/products/{product_id}/stock", response_model=Product)
def update_product_stock(
    product_id: str,
    payload: StockUpdate,
    _: UserPublic = Depends(require_admin),
) -> Product:
    for product in db.products:
        if product.id == product_id:
            for size, qty in payload.stock.items():
                if qty < 0:
                    raise HTTPException(status_code=400, detail="El stock no puede ser negativo.")
                product.stock[size] = qty
            return product
    raise HTTPException(status_code=404, detail="Modelo de camiseta no encontrado.")


@router.post("/designs", response_model=Design3D, status_code=status.HTTP_201_CREATED)
def create_neon_design(
    payload: Design3DCreate,
    _: UserPublic = Depends(require_admin),
) -> Design3D:
    new_design = Design3D(
        id=f"dsn-{uuid.uuid4().hex[:5]}",
        code=payload.code.upper(),
        name=payload.name,
        pattern_type=payload.pattern_type,
        primary_neon=payload.primary_neon,
        secondary_neon=payload.secondary_neon,
        glow_intensity=payload.glow_intensity,
    )
    db.designs.append(new_design)
    return new_design


@router.patch("/orders/{order_id}/status", response_model=Order)
def update_order_status(
    order_id: str,
    payload: OrderStatusUpdate,
    _: UserPublic = Depends(require_admin),
) -> Order:
    for order in db.orders:
        if order.id == order_id:
            order.status = payload.status
            return order
    raise HTTPException(status_code=404, detail="Pedido no encontrado.")
