from typing import Dict, List, Literal
from pydantic import BaseModel, Field


SizeKey = Literal["S", "M", "L", "XL"]
RoleType = Literal["CUSTOMER", "ADMIN"]
OrderStatus = Literal["PAGADO", "EN_PRODUCCION", "ENVIADO"]


class BaseColorOption(BaseModel):
    id: str
    name: str
    hex: str


class Design3D(BaseModel):
    id: str
    code: str
    name: str
    pattern_type: Literal["cyber_skull", "katana_grid", "neural_wave", "tokyo_kanji", "glitch_core", "mecha_wing"]
    primary_neon: str
    secondary_neon: str
    glow_intensity: float = Field(default=1.4, ge=0.2, le=3.0)


class Design3DCreate(BaseModel):
    code: str = Field(..., min_length=3, max_length=20)
    name: str = Field(..., min_length=3, max_length=60)
    pattern_type: Literal["cyber_skull", "katana_grid", "neural_wave", "tokyo_kanji", "glitch_core", "mecha_wing"] = "glitch_core"
    primary_neon: str = "#00F3FF"
    secondary_neon: str = "#FF0055"
    glow_intensity: float = Field(default=1.5, ge=0.2, le=3.0)


class Product(BaseModel):
    id: str
    sku: str
    name: str
    fit: str
    description: str
    price: float
    stock: Dict[SizeKey, int]


class StockUpdate(BaseModel):
    stock: Dict[SizeKey, int]


class OrderItemCreate(BaseModel):
    product_id: str
    design_id: str
    base_color_id: str
    size: SizeKey
    print_scale: int = Field(default=100, ge=50, le=150)
    quantity: int = Field(..., ge=1, le=10)


class OrderCreate(BaseModel):
    customer_name: str = Field(..., min_length=2)
    customer_email: str = Field(..., min_length=5)
    shipping_address: str = Field(..., min_length=5)
    payment_method: str = "CARD_SSL"
    items: List[OrderItemCreate]


class OrderItemDetail(BaseModel):
    product_id: str
    product_name: str
    design_id: str
    design_name: str
    base_color_id: str
    base_color_name: str
    size: SizeKey
    print_scale: int = 100
    quantity: int
    unit_price: float
    subtotal: float


class Order(BaseModel):
    id: str
    customer_name: str
    customer_email: str
    shipping_address: str
    items: List[OrderItemDetail]
    total: float
    status: OrderStatus
    created_at: str


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    role: RoleType = "CUSTOMER"


class UserPublic(BaseModel):
    id: str
    name: str
    email: str
    role: RoleType


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserPublic
