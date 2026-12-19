# NEONTHREAD

NEONTHREAD es una tienda demostrativa de ropa con un configurador 3D. Permite elegir una camiseta, personalizar su color y diseño, previsualizarla con Three.js y crear pedidos desde una interfaz estilo cyberpunk.

El proyecto incluye:

- Catálogo de camisetas y diseños disponibles.
- Inicio de sesión obligatorio con dashboard personal.
- Galería de todos los diseños publicados y selección directa para personalizar.
- Historial privado de pedidos por cuenta.
- Notificaciones Toastify y animaciones cyber-futuristas con soporte para movimiento reducido.
- Visualizador 3D con rotación, zoom y modo de luz UV.
- Vista 3D reactiva al chasis textil y a la talla seleccionados.
- Descarga de la geometría de la camiseta en formato STL binario.
- Control para ajustar el estampado del 50 % al 150 %; el tamaño se conserva en el carrito y el pedido.
- Carrito y un flujo de compra simulado.
- Inicio de sesión y registro.
- Panel de administración para modificar stock, crear diseños y cambiar estados de pedidos.
- Importación local de imágenes PNG, JPG y WEBP para aplicarlas como diseño sobre la camiseta 3D.

## Tecnologías

| Parte | Tecnologías |
| --- | --- |
| Interfaz web | React 18, TypeScript, Vite y React Toastify |
| Gráficos 3D | Three.js |
| API | Python 3.11 o superior, FastAPI y Pydantic |
| Autenticación | Tokens JWT |
| Estilos | CSS |

## Requisitos

Necesitas tener instalado:

- Python 3.11 o una versión posterior.
- Node.js 18 o una versión posterior.
- npm, que normalmente se instala junto con Node.js.

## Ejecutar el proyecto

El backend y el frontend deben ejecutarse al mismo tiempo en dos terminales.

### 1. Iniciar el backend

Desde la carpeta raíz del proyecto:

```powershell
cd backend
python -m venv venv
venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Si PowerShell bloquea la activación del entorno virtual, puedes usar CMD:

```bat
venv\Scripts\activate.bat
```

En macOS o Linux:

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

También puedes copiar el archivo de configuración de ejemplo antes de iniciar la API:

```text
backend/.env.example
```

Copia ese archivo a `backend/.env` si quieres personalizar las opciones JWT o los orígenes permitidos por CORS. Los valores de ejemplo ya permiten ejecutar el proyecto localmente.

La API estará disponible en `http://localhost:8000`.

- Documentación Swagger: `http://localhost:8000/docs`
- Comprobación de estado: `http://localhost:8000/api/health`

### 2. Iniciar el frontend

Abre otra terminal desde la carpeta raíz:

```powershell
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173` en el navegador.

Vite envía las solicitudes `/api` al backend local en `http://localhost:8000`, por lo que no es necesario configurar una URL de API en el navegador.

## Usuarios de demostración

El backend incluye dos usuarios iniciales:

| Función | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@neonthread.io` | `admin123` |
| Cliente | `rider@neonthread.io` | `cyber123` |

Al abrir la aplicación se muestra la pantalla de acceso. Inicia sesión con una cuenta demo o crea una cuenta nueva desde el formulario.

## Cómo funciona

NEONTHREAD separa la interfaz visual del procesamiento de datos:

1. React valida la sesión existente o muestra la pantalla de inicio de sesión/registro.
2. Después de autenticarse, la aplicación carga el dashboard y solicita catálogo, diseños y pedidos a FastAPI.
3. La galería lista todos los diseños publicados; se puede elegir uno para abrirlo en el estudio 3D.
4. El usuario personaliza una camiseta y la configuración se guarda temporalmente en el carrito del navegador.
5. Al confirmar la compra, FastAPI valida el token, vuelve a comprobar el stock y asocia el pedido con el correo autenticado.
6. El dashboard y la sección **Mis pedidos** muestran exclusivamente los pedidos de esa cuenta; el administrador puede consultar todos.

### Flujo para personalizar y comprar

1. Abre `http://localhost:5173` e inicia sesión o crea una cuenta.
2. En el dashboard, abre **Galería** para explorar todos los estampados o **Estudio 3D** para empezar a personalizar.
3. Elige una camiseta, uno de los cuatro colores base y un diseño neón. La silueta y escala de la vista 3D se actualizan con el chasis y la talla seleccionados.
4. Ajusta el tamaño del estampado con el control entre 50 % y 150 % (100 % por defecto). El valor se muestra en el carrito y queda guardado en el detalle del pedido.
5. Opcionalmente, pulsa **Importar PNG, JPG o WEBP** para seleccionar una imagen local. Se admiten PNG, JPG/JPEG y WEBP de hasta 10 MB; la imagen se ajusta dentro del gráfico frontal del modelo y también responde al control de tamaño.
6. Selecciona una talla con stock disponible; el modelo 3D ajusta su escala al instante. Usa el visor para girarlo; el zoom y el modo de luz UV están disponibles.
7. Pulsa **Descargar STL** en el visor para guardar la geometría de la camiseta con el corte y la talla seleccionados.
8. Pulsa **Añadir configuración al carrito**, abre el carrito y selecciona **Proceder al checkout**.
9. Introduce el nombre del receptor y la dirección de entrega. El correo se toma de la cuenta autenticada.
10. Confirma el pago simulado. El backend genera un identificador como `ORD-XXXXXXXX`, marca el pedido como `PAGADO` y descuenta el stock.

El formulario de pago no procesa tarjetas ni realiza cobros reales. Representa el proceso de checkout para que puedas probar el flujo completo sin servicios externos.

### Flujo de autenticación

La autenticación es el primer paso al abrir la aplicación. La sesión se conserva en el navegador y el backend valida el token al restaurarla.

- Un usuario nuevo queda registrado con el rol `CUSTOMER`.
- Tras iniciar sesión, se abre el dashboard con accesos a la galería, el estudio y los pedidos.
- El frontend envía el token JWT en las solicitudes protegidas y al consultar pedidos.
- Los clientes solo pueden consultar sus propios pedidos. Las cuentas `ADMIN` pueden consultar todos y acceder a administración.

Las contraseñas y usuarios son de demostración: se guardan en memoria y no se utiliza una base de datos real ni almacenamiento seguro de credenciales.

### Flujo de administración

1. Inicia sesión con `admin@neonthread.io` y `admin123`.
2. Abre la pestaña **Admin** (solo aparece para la cuenta `ADMIN`).
3. Selecciona una talla y modifica su stock.
4. Crea un diseño indicando código, nombre, tipo de patrón y colores neón.
5. Selecciona un pedido y cambia su estado:
   - `PAGADO`: el pedido se ha registrado.
   - `EN_PRODUCCION`: el pedido está siendo preparado.
   - `ENVIADO`: el pedido ha sido despachado.

Las operaciones de stock, creación de diseños y cambio de estado requieren el token de una cuenta con rol `ADMIN`.

## Panel de administración

Para abrir el panel, inicia sesión con la cuenta de administrador. Desde allí puedes:

- Consultar el inventario por talla.
- Cambiar el stock de cada camiseta.
- Crear un diseño nuevo.
- Cambiar el estado de los pedidos.

Los estados disponibles son `PAGADO`, `EN_PRODUCCION` y `ENVIADO`.

## Arquitectura del proyecto

```text
neonthread-fullstack/
├── pyrightconfig.json      # Configura backend/ como raíz de análisis de Python
├── backend/
│   ├── requirements.txt
│   ├── .env.example
│   └── app/
│       ├── main.py          # Configuración de FastAPI y CORS
│       ├── config.py        # Variables de entorno
│       ├── database.py      # Datos iniciales y almacenamiento temporal
│       ├── schemas.py       # Estructuras de entrada y salida
│       ├── security.py      # Creación y validación de JWT
│       └── routers/
│           ├── auth.py      # Inicio de sesión y registro
│           ├── catalog.py   # Productos, diseños y colores
│           ├── orders.py    # Creación y consulta de pedidos
│           └── admin.py     # Operaciones con permisos de administrador
└── frontend/
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx          # Navegación y estado principal
        ├── api.ts           # Comunicación con la API
        ├── types/index.ts   # Tipos de TypeScript
        ├── components/      # Acceso, dashboard, galería, pedidos, configurador y administración
        │   ├── AuthPage.tsx       # Inicio de sesión y registro
        │   ├── Dashboard.tsx      # Resumen y accesos de la cuenta
        │   ├── DesignGallery.tsx  # Catálogo visual de diseños
        │   └── OrderHistory.tsx   # Historial privado de pedidos
        └── styles/          # Estilos y apariencia responsive
```

## Endpoints principales

| Acción | Método y ruta | Uso |
| --- | --- | --- |
| Comprobar la API | `GET /api/health` | Verifica que el backend está activo. |
| Consultar modelos | `GET /api/products` | Devuelve camisetas y stock por talla. |
| Consultar colores | `GET /api/colors` | Devuelve los colores base disponibles. |
| Consultar diseños | `GET /api/designs` | Devuelve los diseños neón disponibles. |
| Iniciar sesión | `POST /api/auth/login` | Devuelve el usuario y su token JWT. |
| Registrar usuario | `POST /api/auth/register` | Crea una cuenta con rol `CUSTOMER`. |
| Restaurar sesión | `GET /api/auth/me` | Valida el JWT y devuelve el usuario actual. |
| Crear pedido | `POST /api/orders` | Requiere JWT, valida identidad y stock, y crea el pedido. |
| Consultar pedidos | `GET /api/orders` | Requiere JWT; clientes ven sus pedidos y `ADMIN` ve todos. |
| Cambiar stock | `PATCH /api/admin/products/{product_id}/stock` | Actualiza el stock; requiere rol `ADMIN`. |
| Crear diseño | `POST /api/admin/designs` | Añade un diseño; requiere rol `ADMIN`. |
| Cambiar estado | `PATCH /api/admin/orders/{order_id}/status` | Cambia el estado de un pedido; requiere rol `ADMIN`. |

Puedes consultar y probar los endpoints desde `http://localhost:8000/docs`.

## Datos almacenados

Este proyecto es una demostración: los usuarios, productos, diseños y pedidos se guardan únicamente en memoria durante la ejecución del backend.

Al reiniciar el servidor:

- Se pierden los registros creados.
- Se restauran el stock y los datos iniciales.
- Se vuelven a habilitar los usuarios de demostración.

Por este motivo, no es necesario configurar una base de datos para ejecutar el proyecto.

### Importación de imágenes

- Las imágenes se procesan únicamente en el navegador y se convierten a una textura Three.js.
- No se suben archivos al backend ni se crean copias en el disco del servidor.
- El nombre y el contenido de la imagen permanecen en el estado temporal de React y se pierden al recargar la página.
- Tamaño máximo: 10 MB.
- Formatos admitidos: PNG, JPG/JPEG y WEBP.
- La imagen se encaja centrada sobre el panel frontal; no requiere que sus dimensiones coincidan con la textura 1024 × 1024.

### Descarga de modelos STL

- **Descargar STL** exporta en formato STL binario la geometría de la camiseta mostrada en el estudio 3D.
- La escala del modelo exportado refleja el corte y la talla seleccionados.
- STL guarda geometría, no colores ni texturas: el estampado neón y las imágenes importadas no se incluyen en el archivo.

## Comandos útiles

Desde `frontend/`:

```bash
npm run dev      # Servidor de desarrollo
npm run build    # Comprobación TypeScript y compilación de producción
npm run preview  # Previsualizar la compilación
```

Desde `backend/` con el entorno virtual activo:

```bash
python -m compileall -q app  # Comprueba la sintaxis de los módulos del backend
uvicorn app.main:app --reload --port 8000
```

En VS Code, Pylance usa `pyrightconfig.json` para resolver los imports del backend y mostrar sus diagnósticos de tipos.
