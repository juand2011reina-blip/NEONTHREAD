# NEONTHREAD // Moda Cyber-Futurista a Medida (Full-Stack MVP)

Plataforma e-commerce 3D interactiva con estética cyberpunk, gráficos reactivos emisivos y personalización de camisetas en tiempo real, construida siguiendo la arquitectura **MOD_01 – MOD_10** de NEONTHREAD v1.0.

---

## Arquitectura y Stack Tecnológico

| Capa | Tecnologías | Propósito |
| :--- | :--- | :--- |
| **Frontend & 3D** | **React 18**, **TypeScript**, **Vite**, **Three.js** (`@types/three`) | Interfaz modular tipada, visor 3D interactivo 60 FPS, texturas neón emisivas procedurales (`CanvasTexture`) y flujo e-commerce. |
| **Estilos** | **CSS3 Modular Puro** (`variables.css`, `global.css`, `Viewer3D.css`, `Store.css`, `Admin.css`) | Estética cyberpunk con variables de diseño, cuadrícula HUD, efectos neón y diseño responsivo. |
| **Backend API** | **Python 3.11+**, **FastAPI**, **Uvicorn**, **Pydantic v2** | API REST modular (`APIRouter`), validación estricta de esquemas, control transaccional de stock por talla y autenticación JWT. |

---

## Estructura del Proyecto

```text
neonthread-fullstack/
├── README.md
├── backend/
│   ├── requirements.txt
│   ├── .env.example
│   └── app/
│       ├── __init__.py
│       ├── main.py              # Punto de entrada FastAPI, CORS y datos semilla
│       ├── config.py            # Configuración con pydantic-settings
│       ├── schemas.py           # Modelos Pydantic (Camiseta, Diseño3D, Pedido, Auth)
│       ├── database.py          # Repositorio en memoria con persistencia de estado
│       ├── security.py          # Generación y verificación de tokens JWT + roles
│       └── routers/
│           ├── __init__.py
│           ├── auth.py          # POST /api/auth/login, POST /api/auth/register
│           ├── catalog.py       # GET /api/products, GET /api/designs
│           ├── orders.py        # POST /api/orders (descuenta stock), GET /api/orders
│           └── admin.py         # PATCH /api/admin/stock, POST /api/admin/designs, etc.
└── frontend/
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    └── src/
        ├── main.tsx
        ├── App.tsx              # Estado global, carrito, auth y navegación por vistas
        ├── api.ts               # Cliente HTTP tipado hacia FastAPI
        ├── types/
        │   └── index.ts         # Interfaces TypeScript (Product, Design3D, CartItem, Order)
        ├── styles/
        │   ├── variables.css    # Paleta neón (#00F3FF, #FF0055, #39FF14) y tipografías
        │   ├── global.css       # HUD header, botones cyber y layout general
        │   ├── Viewer3D.css     # Contenedor WebGL, telemetría FPS y controles de cámara
        │   ├── Store.css        # Selector de modelos, tallas, carrito y checkout modal
        │   └── Admin.css        # Panel de inventario por talla, diseños y órdenes
        └── components/
            ├── Header.tsx       # Barra de telemetría, navegación y badge de carrito
            ├── ShirtViewer3D.tsx# Motor Three.js: camiseta 3D, órbita, zoom, luz UV y texturas
            ├── Configurator.tsx # Selector de modelo, 4 colores base, 6 estampados y tallas
            ├── CartDrawer.tsx   # Carrito lateral con persistencia de configuración 3D
            ├── CheckoutModal.tsx# Pasarela de pago simulada y recibo digital ORD-XXXX
            ├── AuthModal.tsx    # Login / Registro con JWT y acceso rápido Demo Admin
            └── AdminPanel.tsx   # Gestión en vivo de stock (S/M/L/XL), nuevos diseños y pedidos
```

---

## Instalación y Ejecución Local

### 1. Levantar el Backend (Python + FastAPI)

```bash
cd backend
python -m venv venv

# Activar entorno virtual:
# En Windows (PowerShell/CMD):
venv\Scripts\activate
# En macOS / Linux:
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Iniciar servidor de desarrollo
uvicorn app.main:app --reload --port 8000
```

- **API Base URL:** `http://localhost:8000`
- **Documentación interactiva Swagger UI:** `http://localhost:8000/docs`

### 2. Levantar el Frontend (React + TypeScript + Three.js)

Abre una segunda terminal en la carpeta raíz del proyecto:

```bash
cd frontend

# Instalar dependencias (incluye react, typescript, three y @types/three)
npm install

# Ejecutar servidor de desarrollo Vite
npm run dev
```

- **Aplicación Web:** `http://localhost:5173`

---

## Funcionalidades Implementadas (Trazabilidad MVP)

- **RF-01 / Autenticación JWT:** Inicio de sesión, registro y cambio rápido de rol (`CUSTOMER` / `ADMIN`) con token Bearer.
- **RF-02 / Personalizador 3D (Three.js):**
  - Malla 3D esculpida de camiseta sobre plataforma holográfica con rotación 360° (mouse y touch), zoom y vistas rápidas (*Frontal*, *3/4 Pro*, *Espalda*).
  - **Modo Luz UV:** Incrementa `emissiveIntensity` en tiempo real para previsualizar la tinta reactiva en oscuridad.
  - **4 colores base** y **6 estampados neón** generados dinámicamente mediante `THREE.CanvasTexture`.
- **RF-03 / Carrito y Checkout:** Validación de stock en servidor al confirmar la compra, descuento inmediato de inventario por talla y generación de orden `ORD-XXXX`.
- **RF-04 / Panel de Administración:** Edición en vivo de stock por talla (`S`, `M`, `L`, `XL`), creación de nuevos diseños cyber y actualización del estado de los pedidos (`PAGADO`, `EN_PRODUCCION`, `ENVIADO`).
- **RNF-01 & RNF-02:** Telemetría de FPS y tiempo de arranque WebGL en pantalla, más diseño responsivo para escritorio y móvil.
