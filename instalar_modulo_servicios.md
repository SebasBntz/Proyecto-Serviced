# 🚀 Guía de Instalación del Módulo de Gestión de Servicios

## 📋 **Pasos para Instalar el Módulo**

### **1. Preparar la Base de Datos**

Ejecuta el script SQL para crear las tablas necesarias:

```bash
# Conectar a MySQL
mysql -u root -p

# Seleccionar la base de datos
USE serviced;

# Ejecutar el script de creación
SOURCE base_de_datos/servicios_tables.sql;
```

**O desde línea de comandos:**
```bash
mysql -u root -p serviced < base_de_datos/servicios_tables.sql
```

### **2. Verificar Instalación de Dependencias**

Asegúrate de tener todas las dependencias instaladas:

```bash
# En la raíz del proyecto
npm install

# En el frontend
cd serviced-frontend
npm install
```

### **3. Ejecutar el Servidor**

```bash
# Volver a la raíz del proyecto
cd ..

# Ejecutar en modo desarrollo
npm run dev
```

### **4. Ejecutar el Frontend**

En otra terminal:

```bash
cd serviced-frontend
npm start
```

### **5. Verificar Funcionamiento**

1. **Servidor Backend**: http://localhost:4545
2. **Frontend**: http://localhost:3000
3. **Endpoint de prueba**: http://localhost:4545/test

### **6. Probar la API**

```bash
# Probar servicios
curl http://localhost:4545/servicios

# Probar solicitudes
curl http://localhost:4545/solicitudes
```

---

## ✅ **Verificación de Instalación**

### **Base de Datos:**
```sql
-- Verificar tablas creadas
SHOW TABLES LIKE '%servicio%';

-- Verificar datos de ejemplo
SELECT * FROM servicios LIMIT 5;
SELECT * FROM solicitudes_servicios LIMIT 5;
```

### **Servidor:**
Al iniciar el servidor, deberías ver:
```
=== MÓDULO DE GESTIÓN DE SERVICIOS ===
✅ Rutas de servicios registradas en /servicios
✅ Rutas de solicitudes registradas en /solicitudes
📋 Endpoints disponibles:
   - GET /servicios - Listar todos los servicios
   - POST /servicios - Crear nuevo servicio
   - GET /servicios/:id - Obtener servicio por ID
   - PUT /servicios/:id - Actualizar servicio
   - DELETE /servicios/:id - Eliminar servicio
   - POST /solicitudes - Crear solicitud de servicio
   - GET /solicitudes - Listar solicitudes
   - PUT /solicitudes/:id - Actualizar solicitud
=====================================
```

### **Frontend:**
1. Inicia sesión en la aplicación
2. Ve al Dashboard
3. Haz clic en "Gestión de Servicios"
4. Verifica que puedas ver los servicios de ejemplo

---

## 🧪 **Datos de Prueba Incluidos**

El módulo incluye 8 servicios de ejemplo:

1. **Limpieza Doméstica** - $50,000
2. **Transporte Ejecutivo** - $80,000
3. **Mensajería Express** - $15,000
4. **Corte de Cabello a Domicilio** - $25,000
5. **Asistencia Técnica en Computadores** - $40,000
6. **Cuidado de Mascotas** - $30,000
7. **Instalación de Aire Acondicionado** - $120,000
8. **Clases Particulares** - $35,000

---

## 🔧 **Configuración Adicional**

### **Variables de Entorno**
Asegúrate de tener configurado tu archivo `.env`:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=serviced
PORT=4545
```

### **Permisos de Base de Datos**
El usuario de MySQL debe tener permisos para:
- CREATE TABLE
- INSERT
- UPDATE
- DELETE
- CREATE TRIGGER
- CREATE PROCEDURE

---

## 🚨 **Solución de Problemas**

### **Error de Conexión a BD:**
```bash
# Verificar que MySQL esté corriendo
sudo service mysql status

# Verificar conexión
mysql -u root -p -e "SHOW DATABASES;"
```

### **Error de Puerto Ocupado:**
```bash
# Cambiar puerto en servidor.js
const PORT = process.env.PORT || 4546;
```

### **Error de Dependencias:**
```bash
# Limpiar cache y reinstalar
rm -rf node_modules package-lock.json
npm install
```

### **Error en Frontend:**
```bash
cd serviced-frontend
rm -rf node_modules package-lock.json
npm install
```

---

## 📞 **Soporte**

Si encuentras problemas:

1. Verifica los logs del servidor
2. Revisa la consola del navegador
3. Confirma que todas las dependencias estén instaladas
4. Verifica la conexión a la base de datos

---

## 🎉 **¡Listo!**

Una vez completados estos pasos, tendrás el módulo de Gestión de Servicios completamente funcional en tu aplicación Serviced.

**Características disponibles:**
- ✅ Crear, editar, eliminar servicios
- ✅ Solicitar servicios
- ✅ Gestionar solicitudes
- ✅ Ver estadísticas
- ✅ Interfaz moderna y responsive
- ✅ API REST completa

**¡Disfruta tu nuevo módulo! 🚀**
