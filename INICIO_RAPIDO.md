# 🚀 INICIO RÁPIDO - Sistema de Citas Dealer

## ⚡ Pasos para ejecutar el sistema

### 1️⃣ CONFIGURAR BASE DE DATOS

Abrir MySQL y ejecutar:
```sql
CREATE DATABASE citas_dealer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2️⃣ CONFIGURAR BACKEND

1. Editar `backend/.env` con tus credenciales:
   - DB_PASSWORD: Tu contraseña de MySQL
   - MAIL_USERNAME: Tu email de Gmail
   - MAIL_PASSWORD: Contraseña de aplicación de Gmail

2. Abrir terminal en la carpeta `backend`:
   ```bash
   cd backend
   python app.py
   ```

   ✅ Backend corriendo en: http://localhost:5000

### 3️⃣ EJECUTAR FRONTEND

Abrir otra terminal en la carpeta `frontend`:
```bash
cd frontend
npm run dev
```

✅ Frontend corriendo en: http://localhost:5173

### 4️⃣ ACCEDER AL SISTEMA

Abrir navegador en: http://localhost:5173

**Usuario por defecto:**
- Email: `admin@dealer.com`
- Contraseña: `admin123`
- Rol: Administrador

---

## 📧 Configurar Email (Gmail)

Para que el sistema envíe emails con códigos:

1. Ve a: https://myaccount.google.com/security
2. Activa "Verificación en 2 pasos"
3. Ve a "Contraseñas de aplicaciones"
4. Genera una nueva contraseña
5. Copia esa contraseña en `backend/.env` → `MAIL_PASSWORD`

---

## 👥 FLUJO DEL SISTEMA

### Como VENDEDOR:
1. Login → Dashboard → "Generar Cita"
2. Completar formulario del cliente
3. Se envía código de 6 dígitos al email del cliente
4. Cita queda como "Pendiente"

### Como SECRETARIO:
1. Cliente llega con su código
2. Login → Dashboard → "Verificar Cita"
3. Ingresar código de 6 dígitos
4. Ver información y **Confirmar** o **Cancelar**

### Como ADMIN:
1. Todas las funciones anteriores
2. Dashboard → "Usuarios"
3. Crear/Editar/Eliminar usuarios
4. Asignar roles (vendedor/secretario/admin)

---

## 🎨 DISEÑO

- Colores monocromáticos (negro/blanco/grises)
- Interfaz moderna y minimalista
- Responsive (móvil y desktop)
- Dashboard con estadísticas en tiempo real

---

## ❓ PROBLEMAS COMUNES

**Backend no inicia:**
- Verificar que MySQL esté corriendo
- Revisar credenciales en `.env`
- Verificar que existe la base de datos

**Frontend no conecta:**
- Verificar que backend esté corriendo en puerto 5000
- Abrir consola del navegador para ver errores

**No llegan emails:**
- Verificar configuración de Gmail
- Usar contraseña de aplicación, NO la contraseña normal
- Revisar logs del backend

---

## 📝 NOTAS IMPORTANTES

- El sistema crea automáticamente las tablas en la BD
- Los códigos de verificación son de 6 dígitos numéricos
- Los códigos NO se muestran en pantalla al crear la cita
- Solo el cliente recibe el código por email
- Cada código es único en el sistema

---

¡Sistema listo para usar! 🎉
