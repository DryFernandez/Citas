# Sistema de Citas para Dealer de Automóviles

Sistema completo de agendamiento de citas con roles de usuario (Vendedor, Secretario, Admin) desarrollado con Flask y React.

## 🚀 Características

- **Sistema de autenticación** con JWT
- **3 roles de usuario**:
  - **Vendedor**: Crear y gestionar citas
  - **Secretario**: Verificar citas con código de 6 dígitos
  - **Admin**: Todas las funciones + gestión de usuarios
- **Notificaciones por email** con código de verificación
- **Dashboard** con estadísticas y calendario
- **Diseño moderno monocromático** (negro/blanco/grises)
- **Responsive** para móviles y tablets

## 📋 Requisitos Previos

### Backend
- Python 3.8+
- MySQL 5.7+ o MariaDB 10.3+
- pip

### Frontend
- Node.js 16+
- npm o yarn

## 🔧 Instalación

### 1. Base de Datos

Crear la base de datos MySQL:

```bash
mysql -u root -p
CREATE DATABASE citas_dealer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
exit;
```

### 2. Backend (Flask)

```bash
cd backend

# Crear entorno virtual
python -m venv venv

# Activar entorno virtual
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de MySQL y email
```

**Configurar el archivo `.env`:**

```env
SECRET_KEY=tu-clave-secreta-aqui
JWT_SECRET_KEY=tu-jwt-secret-key-aqui
DEBUG=True

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu-password-mysql
DB_NAME=citas_dealer

# Email (Gmail)
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=True
MAIL_USERNAME=tu-email@gmail.com
MAIL_PASSWORD=tu-app-password
```

**Para Gmail**, necesitas crear una contraseña de aplicación:
1. Ve a tu cuenta de Google
2. Seguridad → Verificación en 2 pasos (activar)
3. Contraseñas de aplicaciones → Generar
4. Usa esa contraseña en `MAIL_PASSWORD`

**Ejecutar el backend:**

```bash
python app.py
```

El servidor estará en `http://localhost:5000`

### 3. Frontend (React + Vite)

```bash
cd frontend

# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev
```

El frontend estará en `http://localhost:5173`

## 👤 Usuarios por Defecto

El sistema crea automáticamente un usuario administrador:

- **Email**: `admin@dealer.com`
- **Contraseña**: `admin123`
- **Rol**: Admin

## 📖 Uso del Sistema

### Como Vendedor

1. Iniciar sesión con credenciales de vendedor
2. Ver dashboard con estadísticas de citas
3. **Generar Cita**:
   - Completar formulario con datos del cliente
   - El sistema envía un código de 6 dígitos al email del cliente
   - La cita queda en estado "Pendiente"

### Como Secretario

1. Iniciar sesión con credenciales de secretario
2. **Verificar Cita**:
   - El cliente llega y proporciona su código de 6 dígitos
   - Ingresar el código en el sistema
   - Ver toda la información de la cita
   - **Confirmar** o **Cancelar** la cita

### Como Admin

1. Acceso a todas las funcionalidades de vendedor y secretario
2. **Gestión de Usuarios**:
   - Crear nuevos usuarios (vendedores, secretarios, admins)
   - Editar información de usuarios
   - Eliminar usuarios
   - Cambiar contraseñas

## 🎨 Diseño

El sistema utiliza una paleta de colores monocromática moderna:

- **Fondo**: Negros y grises oscuros (#0a0a0a, #141414, #1a1a1a)
- **Superficies**: Grises (#242424, #2a2a2a)
- **Texto**: Blanco y grises claros (#ffffff, #b3b3b3)
- **Acentos**: 
  - Éxito: Verde (#4caf50)
  - Advertencia: Naranja (#ff9800)
  - Error: Rojo (#f44336)
  - Info: Azul (#2196f3)

## 📁 Estructura del Proyecto

```
backend/
├── app.py                 # Aplicación principal
├── config.py             # Configuración
├── models.py             # Modelos de BD
├── extensions.py         # Extensiones Flask
├── routes/
│   ├── auth.py          # Rutas de autenticación
│   └── citas.py         # Rutas de citas
├── requirements.txt
└── .env

frontend/
├── src/
│   ├── api/             # Cliente API
│   ├── components/      # Componentes React
│   ├── context/         # Context API
│   ├── pages/          # Páginas
│   ├── App.tsx
│   ├── App.css         # Estilos
│   └── main.tsx
├── package.json
└── vite.config.ts
```

## 🔌 API Endpoints

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/me` - Usuario actual
- `POST /api/auth/register` - Crear usuario (solo admin)
- `GET /api/auth/usuarios` - Listar usuarios (solo admin)

### Citas
- `GET /api/citas` - Listar citas
- `POST /api/citas` - Crear cita (vendedor)
- `GET /api/citas/verificar/:codigo` - Verificar código (secretario)
- `PUT /api/citas/:id/confirmar` - Confirmar cita (secretario)
- `PUT /api/citas/:id/cancelar` - Cancelar cita
- `GET /api/citas/estadisticas` - Estadísticas

## 🛠️ Desarrollo

### Backend

```bash
# Instalar nuevas dependencias
pip install nombre-paquete
pip freeze > requirements.txt

# Crear migraciones (si usas Flask-Migrate)
flask db init
flask db migrate -m "Initial migration"
flask db upgrade
```

### Frontend

```bash
# Instalar nueva dependencia
npm install nombre-paquete

# Build para producción
npm run build

# Preview de producción
npm run preview
```

## 🔐 Seguridad

- Contraseñas hasheadas con bcrypt
- Autenticación con JWT tokens
- CORS configurado
- Validación de datos en backend
- Protección de rutas según roles

## 📝 Notas

- El código de verificación es de 6 dígitos numéricos
- El código NO se muestra en la interfaz al generar la cita
- Los códigos son únicos en el sistema
- Las citas tienen estados: pendiente, confirmada, cancelada, completada
- Los emails se envían de forma asíncrona

## 🐛 Solución de Problemas

### Error de conexión a MySQL
- Verificar que MySQL esté corriendo
- Comprobar credenciales en `.env`
- Verificar que la base de datos existe

### Error al enviar emails
- Verificar configuración SMTP en `.env`
- Para Gmail, usar contraseña de aplicación
- Verificar que el puerto 587 esté abierto

### Error de CORS
- Verificar que el frontend corra en `http://localhost:5173`
- Verificar configuración de CORS en `app.py`

## 📄 Licencia

Este proyecto es de uso privado para el dealer de automóviles.

## ✨ Créditos

Desarrollado con Flask, React, TypeScript y mucho ☕
