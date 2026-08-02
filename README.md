# Proyecto Eventos - Backend II

API REST para una **Plataforma de Eventos e Inscripciones**, desarrollada como proyecto final del curso Backend II.

Esta pre-entrega corresponde al **refactor arquitectónico inicial**: se deja armada la estructura base del servidor, organizada por capas, lista para escalar en las próximas entregas (registro, login, JWT, cookies, Passport, roles, autorización, gestión de eventos, inscripciones, control de cupos y notificaciones).

## Temática

Plataforma de Eventos e Inscripciones: permite gestionar eventos y las inscripciones (sesiones) de usuarios a dichos eventos.

## Tecnologías

- Node.js
- Express
- Mongoose (MongoDB)
- bcrypt (hash de contraseñas)
- dotenv
- Módulos ESM (import/export)

## Instalación

```bash
git clone <url-del-repositorio>
cd proyecto-eventos
npm install
```

## Configuración de variables de entorno

Copiar el archivo `.env.example` a `.env` y completar los valores:

```bash
cp .env.example .env
```

Variables disponibles:

| Variable    | Descripción                              |
|-------------|-------------------------------------------|
| PORT        | Puerto en el que corre el servidor         |
| NODE_ENV    | Entorno de ejecución (development/production) |
| MONGO_URL   | URL de conexión a MongoDB                  |
| JWT_SECRET  | Secreto usado para firmar los JWT          |

## Cómo ejecutar

```bash
npm start
```

o en modo desarrollo (con recarga automática):

```bash
npm run dev
```

El servidor levanta por defecto en `http://localhost:8080`.

## Estructura de carpetas

```
proyecto-eventos/
├── src/
│   ├── app.js                # configura Express (no levanta el servidor)
│   ├── server.js             # levanta el servidor
│   ├── config/               # configuración (conexión a DB, etc.)
│   ├── routes/                # definición de rutas
│   │   ├── events.router.js
│   │   └── sessions.router.js
│   ├── controllers/           # manejo de req/res
│   ├── services/              # lógica de negocio
│   ├── repositories/          # abstracción sobre el DAO
│   ├── dao/                   # acceso a datos
│   ├── models/                 # esquemas de Mongoose
│   │   ├── User.js
│   │   └── Event.js
│   ├── middlewares/            # middlewares personalizados
│   └── utils/                  # utilidades varias
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Rutas disponibles

| Método | Ruta               | Descripción                                  |
|--------|--------------------|-----------------------------------------------|
| GET    | /api/health        | Verifica que el servidor está activo          |
| GET    | /api/events        | Lista de eventos (vacía en esta etapa)        |
| POST   | /api/sessions/register | Registro seguro de usuarios (ver detalle abajo) |
| POST   | /api/sessions/login    | Estructura inicial, sin lógica de auth aún |

### Ejemplos de respuesta

`GET /api/health`
```json
{ "status": "ok", "message": "Servidor activo" }
```

`GET /api/events`
```json
{ "status": "success", "payload": [] }
```

## Registro de usuarios — POST /api/sessions/register

Requiere tener MongoDB corriendo y `MONGO_URL` configurado en `.env`.

### Campos que espera el body (JSON)

| Campo      | Tipo   | Obligatorio | Validación                          |
|------------|--------|-------------|--------------------------------------|
| first_name | string | sí          | no vacío                             |
| last_name  | string | sí          | no vacío                             |
| email      | string | sí          | formato de email válido, se normaliza (trim + lowercase) |
| password   | string | sí          | mínimo 8 caracteres                   |

> El campo `role` **no** se recibe del body: todo registro público se crea con `role: "user"`.

### Cómo probarlo

Con el servidor corriendo (`npm run dev` o `npm start`), hacer un POST con `curl`, Postman o Thunder Client:

```bash
curl -X POST http://localhost:8080/api/sessions/register \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Ana",
    "last_name": "Pérez",
    "email": "Ana@Mail.com ",
    "password": "Secreta123"
  }'
```

**Respuesta esperada (201 Created)** — nótese el email normalizado y que **no** se devuelve la contraseña:
```json
{
  "status": "success",
  "payload": {
    "id": "665f2a...",
    "first_name": "Ana",
    "last_name": "Pérez",
    "email": "ana@mail.com",
    "role": "user"
  }
}
```

### Casos de error a probar

| Caso                          | Status | Respuesta                                              |
|--------------------------------|--------|---------------------------------------------------------|
| Campos faltantes               | 400    | `{ "status": "error", "message": "Faltan campos obligatorios" }` |
| Email con formato inválido     | 400    | `{ "status": "error", "message": "El formato del email no es válido" }` |
| Contraseña muy corta (<8)      | 400    | `{ "status": "error", "message": "La contraseña debe tener al menos 8 caracteres" }` |
| Email ya registrado            | 409    | `{ "status": "error", "message": "El email ya está registrado" }` |

### Cómo verificar que la contraseña está protegida

1. Registrar un usuario con el request de ejemplo de arriba.
2. Revisar la respuesta del endpoint: no debe aparecer el campo `password` en ningún formato.
3. Conectarse a la base (por ejemplo con `mongosh` o MongoDB Compass) y revisar la colección `users`: el campo `password` debe verse como un hash de bcrypt (algo como `$2b$10$...`), nunca como el texto original.

## Arquitectura del registro

La lógica está distribuida en capas:

```
routes/sessions.router.js        → define la ruta POST /register
controllers/sessions.controller.js → recibe req/res, mapea errores a status HTTP
services/sessions.service.js      → validaciones, normalización, hash, reglas de negocio
repositories/users.repository.js  → abstracción sobre el DAO
dao/users.dao.js                  → acceso directo al modelo de Mongoose
models/User.js                    → esquema de Mongoose (first_name, last_name, email, password, role)
utils/hash.js                     → helper reutilizable de bcrypt (hash y compare)
utils/validators.js               → helpers reutilizables de validación
```

## Próximas entregas

- Login de usuarios, JWT, cookies, ruta `current`
- Autenticación con Passport
- Roles y autorización
- CRUD completo de eventos
- Inscripciones a eventos y control de cupos
- Notificaciones
