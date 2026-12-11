# Jardín de Sarón · Tienda en línea

Página de pedidos de la florería Jardín de Sarón (Ciudad Juárez, Chihuahua): catálogo, carrito,
entrega a domicilio (+$50 MXN) o recoger en tienda, pago con PayPal o tarjeta, y un panel para
que la florería vea y atienda los pedidos.

## Arquitectura

```
navegador ──► web (nginx) ──► /           archivos de React
                         └──► /api/*  ──► api (FastAPI, Python) ──► db (PostgreSQL)
                                                  └──► PayPal (cobros)
```

| Servicio | Tecnología | Qué hace |
|---|---|---|
| `web` | React 19 + TypeScript + Bootstrap 5 (Vite), servido por nginx | Tienda y panel `/admin`. nginx también hace de proxy hacia la API, limita peticiones y pone cabeceras de seguridad. |
| `api` | Python 3.13, FastAPI, SQLAlchemy 2, Alembic | Catálogo, pedidos, cálculo de totales, cobros con PayPal, panel de administración. Aplica las migraciones al arrancar. |
| `db` | PostgreSQL 16 | Productos y pedidos. Está en una red interna: no se puede alcanzar desde fuera. |

Reglas importantes:
- **Los precios y el envío se calculan en el servidor**, nunca se confía en lo que manda el navegador.
- Cada partida del pedido guarda una copia del nombre y precio del producto al momento de la compra.
- El pedido se marca como pagado solo después de que PayPal confirma el cobro **y** el monto coincide.
- Confirmar un pago dos veces no cobra dos veces (operación idempotente).

### Estructura

```
api/
  app/
    core/          configuración (.env) y seguridad del panel
    db/            conexión y catálogo inicial
    models/        tablas (Product, Order, OrderItem)
    schemas/       validación de entrada y salida (Pydantic)
    repositories/  consultas a la base de datos
    services/      reglas de negocio: pedidos, precios, pagos (PayPal / simulado)
    routers/       rutas HTTP públicas y de administración
  alembic/         migraciones de la base de datos
  tests/           pruebas (pytest)
  requirements.txt / requirements-dev.txt
web/
  src/
    api/           cliente HTTP de la API
    features/      catalog, cart, checkout, admin, layout (cada componente con su .scss)
    pages/         páginas
    styles/        tema de Bootstrap y colores de la marca (_tokens.scss)
    lib/, types/   utilidades y tipos
  nginx.conf
docker-compose.yml
.env.example
```

## Ponerlo en marcha (servidor con Docker)

```bash
cp .env.example .env      # y edita las claves
docker compose up -d --build
```

La tienda queda en `http://IP-DEL-SERVIDOR/` y el panel en `http://IP-DEL-SERVIDOR/admin`
(entra con el valor de `ADMIN_TOKEN`).

Actualizar después de cambios: `docker compose up -d --build`.
Respaldo de la base de datos: `docker compose exec db pg_dump -U jardin jardin > respaldo.sql`.

## Pagos

`PAYMENT_MODE` en `.env`:

- `mock`: pagos simulados para enseñar la página. No cobra nada.
- `sandbox`: PayPal de pruebas. Crea una app en https://developer.paypal.com (Apps & Credentials, modo Sandbox) y copia su Client ID y Secret.
- `live`: cobros reales. Usa las credenciales Live de una cuenta PayPal **Business**.

Los botones de PayPal muestran también la opción "Tarjeta de débito o crédito", así el cliente
puede pagar con tarjeta sin tener cuenta PayPal.

## Desarrollo local

API (con entorno virtual):

```bash
cd api
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
pytest                                   # pruebas
DATABASE_URL=postgresql+psycopg://usuario:clave@localhost:5432/jardin alembic upgrade head
uvicorn app.main:app --reload            # http://localhost:8000/docs
```

Frontend:

```bash
cd web
npm install
npm run dev                              # http://localhost:5173 (redirige /api a localhost:8000)
```

## Pendiente para salir a producción

- Productos, precios y fotos reales (se editan precios desde `/admin`; fotos con `image_url`).
- Dirección, horario y teléfono de la tienda (pie de página).
- Cuenta PayPal Business y credenciales.
- Dominio y HTTPS para que sea accesible desde internet.
- Aviso por correo o WhatsApp cuando entra un pedido (hoy se ven en `/admin`).
