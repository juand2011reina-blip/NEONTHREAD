from datetime import datetime, timezone
import random
from typing import List
from fastapi import APIRouter, HTTPException, status
from ..database import db
from ..schemas import Order, OrderCreate, OrderItemDetail

router = APIRouter(prefix="/api/orders", tags=["Pedidos & Checkout"])


@router.get("", response_model=List[Order])
def get_orders() -> List[Order]:
    return db.orders


@router.post("", response_model=Order, status_code=status.HTTP_201_CREATED)
def create_order(payload: OrderCreate) -> Order:
    if not payload.items:
        raise HTTPException(status_code=400, detail="El carrito está vacío.")

    product_map = {p.id: p for p in db.products}
    design_map = {d.id: d for d in db.designs}
    color_map = {c.id: c for c in db.base_colors}

    # 1. Validar existencia y stock disponible antes de descontar
    for item in payload.items:
        product = product_map.get(item.product_id)
        if not product:
            raise HTTPException(status_code=404, detail=f"Producto {item.product_id} no encontrado.")
        if item.design_id not in design_map:
            raise HTTPException(status_code=404, detail=f"Diseño 3D {item.design_id} no encontrado.")
        if item.base_color_id not in color_map:
            raise HTTPException(status_code=404, detail=f"Color {item.base_color_id} no encontrado.")

        available = product.stock.get(item.size, 0)
        if available < item.quantity:
            raise HTTPException(
                status_code=409,
                detail=f"Stock insuficiente para {product.name} talla {item.size} (disponible: {available}).",
            )

    # 2. Descontar stock y construir detalle de orden
    detailed_items: List[OrderItemDetail] = []
    total = 0.0

    for item in payload.items:
        product = product_map[item.product_id]
        design = design_map[item.design_id]
        color = color_map[item.base_color_id]

        product.stock[item.size] -= item.quantity
        subtotal = round(product.price * item.quantity, 2)
        total = round(total + subtotal, 2)

        detailed_items.append(
            OrderItemDetail(
                product_id=product.id,
                product_name=product.name,
                design_id=design.id,
                design_name=design.name,
                base_color_id=color.id,
                base_color_name=color.name,
                size=item.size,
                quantity=item.quantity,
                unit_price=product.price,
                subtotal=subtotal,
            )
        )

    order = Order(
        id=f"ORD-{random.randint(1000, 9999)}",
        customer_name=payload.customer_name,
        customer_email=payload.customer_email,
        shipping_address=payload.shipping_address,
        items=detailed_items,
        total=total,
        status="PAGADO",
        created_at=datetime.now(timezone.utc).isoformat(),
    )
    db.orders.insert(0, order)
    return order
