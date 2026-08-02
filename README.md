# Proyecto Eventos - Backend II

API REST para una Plataforma de Eventos e Inscripciones, desarrollada como proyecto final del curso Backend II.

Esta pre-entrega incorpora un sistema de autorización por roles: además de autenticarse (saber *quién* es el usuario), la API ahora valida *qué puede hacer* cada usuario según su rol.

## Roles

El modelo `User` tiene un campo `role` con tres valores posibles: `user`, `organizer`, `admin`. Por defecto, todo registro público crea un usuario con `role: "user"` — no es posible elegir el rol desde el body del registro.

## Matriz de permisos

| Acción | user | organizer | admin |
|---|:---:|:---:|:---:|
| Consultar eventos publicados | ✅ | ✅ | ✅ |
| Crear eventos | ❌ | ✅ | ✅ |
| Modificar/cancelar eventos propios | ❌ | ✅ | ✅ |
| Modificar cualquier evento | ❌ | ❌ | ✅ |
| Ver todos los usuarios | ❌ | ❌ | ✅ |

## Diferencia entre 401 y 403

- **401 (No autenticado):** no hay cookie, o el JWT es inválido/expiró. La API no sabe quién es el usuario.
- **403 (Sin permisos):** el usuario está autenticado (la API sabe quién es), pero su rol no lo autoriza a esa acción, o intenta modificar un recurso que no le pertenece.

La API nunca devuelve 500 para estos casos — son errores de negocio esperados, no fallas del servidor.

## Middlewares

| Middleware | Ubicación | Función |
|---|---|---|
| `authenticate` | `src/middlewares/auth.middleware.js` | Lee y valida el JWT desde la cookie `currentUser`, puebla `req.user`. Responde 401 si no hay sesión válida |
| `authorize(roles)` | `src/middlewares/authorize.middleware.js` | Recibe un array de roles permitidos, compara contra `req.user.role`. Responde 403 si no coincide |

Ambos son reutilizables y genéricos — no tienen lógica de negocio de eventos ni de usuarios adentro, y se aplican como cualquier middleware de Express en la definición de cada ruta.

## Rutas protegidas

| Método | Ruta | Middleware(s) | Roles permitidos |
|---|---|---|---|
| GET | `/api/sessions/current` | `authenticate` | Cualquier usuario autenticado |
| GET | `/api/events` | (ninguno) | Público |
| POST | `/api/events` | `authenticate`, `authorize(["organizer","admin"])` | organizer, admin |
| PUT | `/api/events/:id` | `authenticate`, `authorize(["organizer","admin"])` + validación de ownership en el service | organizer (solo propios), admin (cualquiera) |
| GET | `/api/users` | `authenticate`, `authorize(["admin"])` | admin |

### Ejemplo — POST `/api/events` con rol `user`
**Response 403:**
```json
{ "status": "error", "message": "No tenés permisos para realizar esta acción" }
```

### Ejemplo — POST `/api/events` con rol `organizer` o `admin`
**Response 201:**
```json
{ "status": "success", "payload": { "id": "6690...", "title": "Congreso Tech 2026", "organizer": "665f2a..." } }
```

### Ejemplo — ruta privada sin cookie
**Response 401:**
```json
{ "status": "error", "message": "No autenticado" }
```

### Ejemplo — organizer modificando un evento ajeno
**Response 403:**
```json
{ "status": "error", "message": "No podés modificar un evento que no te pertenece" }
```

## Propiedad de recursos (ownership)

Al editar un evento (`PUT /api/events/:id`), el service compara el `organizer` del evento contra el `id` del usuario autenticado:
- Si coinciden → puede editar (es el dueño)
- Si el usuario es `admin` → puede editar sin importar el dueño
- En cualquier otro caso → 403

## Variables de entorno

```bash
cp .env.example .env
```

| Variable | Descripción |
|---|---|
| PORT | Puerto en el que corre el servidor |
| NODE_ENV | Entorno de ejecución |
| MONGO_URL | URL de conexión a MongoDB |
| JWT_SECRET | Secreto usado para firmar los JWT |
| JWT_EXPIRES_IN | Tiempo de expiración del JWT |

## Cómo ejecutar

```bash
npm install
npm run dev
```

## Estructura del proyecto

src/
├── app.js
├── server.js
├── config/
│ ├── db.config.js
│ └── passport.config.js
├── models/
│ ├── User.js
│ └── Event.js
├── controllers/
│ ├── sessions.controller.js
│ ├── events.controller.js
│ └── users.controller.js
├── routes/
│ ├── sessions.router.js
│ ├── events.router.js
│ └── users.router.js
├── middlewares/
│ ├── auth.middleware.js
│ └── authorize.middleware.js
├── services/
│ └── events.service.js
├── repositories/
│ ├── users.repository.js
│ └── events.repository.js
├── dao/
│ ├── users.dao.js
│ └── events.dao.js
└── utils/
├── hash.js
├── jwt.js
└── validators.js

## Próximas entregas
- Inscripciones a eventos y control de cupos
- Notificaciones