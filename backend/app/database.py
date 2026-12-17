from datetime import datetime, timezone
from typing import Dict, List
from .schemas import BaseColorOption, Design3D, Order, Product


class InMemoryStore:
    def __init__(self) -> None:
        self.base_colors: List[BaseColorOption] = [
            BaseColorOption(id="obsidian", name="Obsidiana Mate", hex="#12141d"),
            BaseColorOption(id="carbon", name="Grafito Táctico", hex="#252a38"),
            BaseColorOption(id="abyss_navy", name="Azul Abismo", hex="#0f1e36"),
            BaseColorOption(id="ghost_white", name="Blanco Sintético", hex="#e4e9f2"),
        ]

        self.designs: List[Design3D] = [
            Design3D(
                id="dsn-01",
                code="NT-SKULL//01",
                name="Cyber Oni Protocol",
                pattern_type="cyber_skull",
                primary_neon="#00F3FF",
                secondary_neon="#FF0055",
                glow_intensity=1.5,
            ),
            Design3D(
                id="dsn-02",
                code="NT-KATANA//02",
                name="Ronin Circuit Grid",
                pattern_type="katana_grid",
                primary_neon="#FF0055",
                secondary_neon="#00F3FF",
                glow_intensity=1.4,
            ),
            Design3D(
                id="dsn-03",
                code="NT-NEURAL//03",
                name="Synapse Pulse Wave",
                pattern_type="neural_wave",
                primary_neon="#39FF14",
                secondary_neon="#00F3FF",
                glow_intensity=1.6,
            ),
            Design3D(
                id="dsn-04",
                code="NT-TOKYO//04",
                name="Neo-Shibuya Sector 9",
                pattern_type="tokyo_kanji",
                primary_neon="#FFE600",
                secondary_neon="#FF0055",
                glow_intensity=1.45,
            ),
            Design3D(
                id="dsn-05",
                code="NT-GLITCH//05",
                name="Kernel Panic Override",
                pattern_type="glitch_core",
                primary_neon="#BD00FF",
                secondary_neon="#00F3FF",
                glow_intensity=1.55,
            ),
            Design3D(
                id="dsn-06",
                code="NT-MECHA//06",
                name="Valkyrie Exoskeleton",
                pattern_type="mecha_wing",
                primary_neon="#00F3FF",
                secondary_neon="#39FF14",
                glow_intensity=1.5,
            ),
        ]

        self.products: List[Product] = [
            Product(
                id="prod-01",
                sku="NT-TEE-OVR",
                name="Oversize Cyber-Tech Tee",
                fit="Corte Holgado Urbano // 280 GSM",
                description="Algodón técnico de alto gramaje con costuras termoselladas y tinta reactiva UV.",
                price=58.0,
                stock={"S": 6, "M": 12, "L": 8, "XL": 0},
            ),
            Product(
                id="prod-02",
                sku="NT-TEE-SLM",
                name="Slim Fit Neural Tee",
                fit="Corte Anatómico // Elastano Tech",
                description="Tejido transpirable micro-perforado con ajuste ergonómico para movilidad nocturna.",
                price=52.0,
                stock={"S": 4, "M": 9, "L": 0, "XL": 5},
            ),
            Product(
                id="prod-03",
                sku="NT-TEE-ARM",
                name="Heavyweight Armor Tee",
                fit="Estructura Boxy // 320 GSM",
                description="Silueta estructurada de hombros caídos con paneles laterales reforzados.",
                price=65.0,
                stock={"S": 0, "M": 7, "L": 10, "XL": 3},
            ),
        ]

        self.users: Dict[str, dict] = {
            "admin@neonthread.io": {
                "id": "usr-admin-01",
                "name": "Operador Admin",
                "email": "admin@neonthread.io",
                "password": "admin123",
                "role": "ADMIN",
            },
            "rider@neonthread.io": {
                "id": "usr-cust-01",
                "name": "Kira Vance",
                "email": "rider@neonthread.io",
                "password": "cyber123",
                "role": "CUSTOMER",
            },
        }

        self.orders: List[Order] = [
            Order(
                id="ORD-8841",
                customer_name="Kira Vance",
                customer_email="rider@neonthread.io",
                shipping_address="Sector 7G, Torre Neón 404",
                items=[],
                total=58.0,
                status="EN_PRODUCCION",
                created_at=datetime.now(timezone.utc).isoformat(),
            )
        ]


db = InMemoryStore()
