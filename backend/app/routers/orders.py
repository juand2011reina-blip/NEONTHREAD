from datetime import datetime, timezone
import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from ..database import db
from ..schemas import Order, OrderCreate, OrderItemDetail, SizeKey, UserPublic
from ..security import get_current_user

router = APIRouter(prefix="/api/orders", tags=["Pedidos & Checkout"])


@router.get("", response_model=List[Order])
def get_orders(user: UserPublic = Depends(get_current_user)) -> List[Order]:
    if user.role == "ADMIN":
        return db.orders
    return [order for order in db.orders if order.customer_email.lower() == user.email.lower()]


@router.post("", response_model=Order, status_code=status.HTTP_201_CREATED)
def create_order(
    payload: OrderCreate,
    user: UserPublic = Depends(get_current_user),
) -> Order:
    if not payload.items:
        raise HTTPException(status_code=400, detail="El carrito está vacío.")
    if payload.customer_email.lower().strip() != user.email.lower():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="El pedido debe usar el correo de la cuenta autenticada.",
        )

    product_map = {p.id: p for p in db.products}
    design_map = {d.id: d for d in db.designs}
    color_map = {c.id: c for c in db.base_colors}
    requested_stock: dict[tuple[str, SizeKey], int] = {}

    # 1. Validar existencia y agregar cantidades repetidas por producto/talla
    for item in payload.items:
        product = product_map.get(item.product_id)
        if not product:
            raise HTTPException(status_code=404, detail=f"Producto {item.product_id} no encontrado.")
        if item.design_id not in design_map:
            raise HTTPException(status_code=404, detail=f"Diseño 3D {item.design_id} no encontrado.")
        if item.base_color_id not in color_map:
            raise HTTPException(status_code=404, detail=f"Color {item.base_color_id} no encontrado.")

        stock_key = (item.product_id, item.size)
        requested_stock[stock_key] = requested_stock.get(stock_key, 0) + item.quantity

    for (product_id, size), quantity in requested_stock.items():
        product = product_map[product_id]
        available = product.stock.get(size, 0)
        if available < quantity:
            raise HTTPException(
                status_code=409,
                detail=f"Stock insuficiente para {product.name} talla {size} (disponible: {available}).",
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
                print_scale=item.print_scale,
                quantity=item.quantity,
                unit_price=product.price,
                subtotal=subtotal,
            )
        )

    order = Order(
        id=f"ORD-{uuid.uuid4().hex[:8].upper()}",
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
