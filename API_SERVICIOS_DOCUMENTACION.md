# 📚 Documentación del Módulo de Gestión de Servicios

## 🚀 **Resumen**
El módulo de Gestión de Servicios proporciona un CRUD completo para administrar servicios y solicitudes de servicios en la plataforma Serviced.

## 🗄️ **Estructura de Base de Datos**

### Tabla `servicios`
```sql
- id (int, PK, AUTO_INCREMENT)
- nombre_servicio (varchar(100), NOT NULL, UNIQUE)
- descripcion (text, opcional)
- precio (decimal(10,2), NOT NULL)
- categoria (varchar(50), default 'General')
- estado (enum: 'Activo', 'Inactivo', 'Suspendido')
- fecha_creacion (timestamp, auto)
- fecha_actualizacion (timestamp, auto)
```

### Tabla `solicitudes_servicios`
```sql
- id (int, PK, AUTO_INCREMENT)
- id_servicio (int, FK → servicios.id)
- id_usuario (int, FK → usuarios.id)
- fecha_solicitud (timestamp, auto)
- fecha_programada (timestamp, opcional)
- descripcion_solicitud (text, NOT NULL)
- direccion_servicio (varchar(255), opcional)
- telefono_contacto (varchar(15), opcional)
- estado_solicitud (enum: 'Pendiente', 'En Proceso', 'Completado', 'Cancelado', 'Rechazado')
- observaciones (text, opcional)
- fecha_actualizacion (timestamp, auto)
```

## 🌐 **Endpoints de la API**

### **SERVICIOS**

#### 1. **Crear Servicio**
```http
POST /servicios
Content-Type: application/json

{
  "nombre_servicio": "Limpieza Doméstica",
  "descripcion": "Servicio completo de limpieza para hogares",
  "precio": 50000.00,
  "categoria": "Limpieza"
}
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Servicio creado exitosamente",
  "servicio": {
    "id": 1,
    "nombre_servicio": "Limpieza Doméstica",
    "descripcion": "Servicio completo de limpieza para hogares",
    "precio": 50000.00,
    "categoria": "Limpieza"
  }
}
```

#### 2. **Listar Todos los Servicios**
```http
GET /servicios
```

**Con Filtros:**
```http
GET /servicios?categoria=Limpieza&estado=Activo&precio_min=30000&precio_max=100000
```

**Respuesta:**
```json
{
  "success": true,
  "servicios": [
    {
      "id": 1,
      "nombre_servicio": "Limpieza Doméstica",
      "descripcion": "Servicio completo de limpieza para hogares",
      "precio": 50000.00,
      "categoria": "Limpieza",
      "estado": "Activo",
      "fecha_creacion": "2025-01-20T10:30:00.000Z",
      "total_solicitudes": 15,
      "solicitudes_completadas": 12
    }
  ],
  "total": 1
}
```

#### 3. **Obtener Servicios Activos**
```http
GET /servicios/activos
```

#### 4. **Obtener Servicio por ID**
```http
GET /servicios/1
```

#### 5. **Buscar Servicios**
```http
GET /servicios/buscar?nombre=limpieza
```

#### 6. **Obtener Servicios por Categoría**
```http
GET /servicios/categoria/Limpieza
```

#### 7. **Actualizar Servicio**
```http
PUT /servicios/1
Content-Type: application/json

{
  "precio": 55000.00,
  "descripcion": "Servicio mejorado de limpieza doméstica"
}
```

#### 8. **Eliminar Servicio (Lógica)**
```http
DELETE /servicios/1
```

#### 9. **Obtener Categorías**
```http
GET /servicios/categorias
```

#### 10. **Obtener Estadísticas**
```http
GET /servicios/estadisticas
```

**Respuesta:**
```json
{
  "success": true,
  "estadisticas": {
    "total_servicios": 8,
    "servicios_activos": 7,
    "servicios_inactivos": 1,
    "servicios_suspendidos": 0,
    "precio_promedio": 67500.00,
    "precio_minimo": 15000.00,
    "precio_maximo": 120000.00,
    "categorias_disponibles": 6
  },
  "servicios_populares": [...]
}
```

#### 11. **Obtener Servicios Populares**
```http
GET /servicios/populares?limite=5
```

---

### **SOLICITUDES DE SERVICIOS**

#### 1. **Crear Solicitud de Servicio**
```http
POST /solicitudes
Content-Type: application/json

{
  "id_servicio": 1,
  "descripcion_solicitud": "Necesito limpieza completa de mi apartamento",
  "direccion_servicio": "Calle 123 #45-67, Bogotá",
  "telefono_contacto": "3012345678",
  "fecha_programada": "2025-01-25T14:00:00.000Z",
  "observaciones": "Apartamento de 3 habitaciones"
}
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Solicitud de servicio creada exitosamente",
  "solicitud": {
    "id": 1,
    "id_servicio": 1,
    "id_usuario": 78,
    "estado_solicitud": "Pendiente"
  }
}
```

#### 2. **Listar Todas las Solicitudes**
```http
GET /solicitudes
```

**Con Filtros:**
```http
GET /solicitudes?estado_solicitud=Pendiente&id_usuario=78&fecha_desde=2025-01-01
```

#### 3. **Obtener Solicitudes de un Usuario**
```http
GET /solicitudes/usuario/78
```

#### 4. **Obtener Mis Solicitudes**
```http
GET /solicitudes/mis-solicitudes
```

#### 5. **Obtener Solicitud por ID**
```http
GET /solicitudes/1
```

**Respuesta:**
```json
{
  "success": true,
  "solicitud": {
    "id": 1,
    "id_servicio": 1,
    "nombre_servicio": "Limpieza Doméstica",
    "descripcion_servicio": "Servicio completo de limpieza para hogares",
    "precio": 50000.00,
    "categoria": "Limpieza",
    "id_usuario": 78,
    "nombre_usuario": "Sebastián Benítez",
    "correo_usuario": "sebastianjey@gmail.com",
    "telefono_usuario": "3016908732",
    "fecha_solicitud": "2025-01-20T15:30:00.000Z",
    "fecha_programada": "2025-01-25T14:00:00.000Z",
    "descripcion_solicitud": "Necesito limpieza completa de mi apartamento",
    "direccion_servicio": "Calle 123 #45-67, Bogotá",
    "telefono_contacto": "3012345678",
    "estado_solicitud": "Pendiente",
    "observaciones": "Apartamento de 3 habitaciones",
    "fecha_actualizacion": "2025-01-20T15:30:00.000Z"
  }
}
```

#### 6. **Actualizar Solicitud**
```http
PUT /solicitudes/1
Content-Type: application/json

{
  "descripcion_solicitud": "Actualizada: Necesito limpieza profunda",
  "fecha_programada": "2025-01-26T10:00:00.000Z"
}
```

#### 7. **Actualizar Estado de Solicitud (Solo Administradores)**
```http
PUT /solicitudes/1/estado
Content-Type: application/json

{
  "nuevo_estado": "En Proceso",
  "observaciones": "Equipo asignado, inicio programado"
}
```

#### 8. **Eliminar Solicitud**
```http
DELETE /solicitudes/1
```

#### 9. **Obtener Estadísticas de Solicitudes**
```http
GET /solicitudes/estadisticas
```

#### 10. **Obtener Solicitudes por Estado**
```http
GET /solicitudes/estado/Pendiente?limite=10
```

#### 11. **Obtener Solicitudes Recientes**
```http
GET /solicitudes/recientes?limite=5
```

---

## 🔒 **Autenticación y Permisos**

### **Niveles de Acceso:**
- **Cliente**: Puede crear solicitudes, ver sus propias solicitudes
- **Administrador**: Acceso completo a todos los endpoints
- **Profesional**: Acceso limitado según configuración

### **Headers Requeridos:**
```http
Content-Type: application/json
Authorization: Bearer <token>
```

---

## ⚠️ **Códigos de Respuesta HTTP**

- **200**: Éxito
- **201**: Creado exitosamente
- **400**: Error en los datos enviados
- **401**: No autenticado
- **403**: Sin permisos
- **404**: Recurso no encontrado
- **500**: Error interno del servidor

---

## 🔍 **Validaciones**

### **Servicios:**
- `nombre_servicio`: Requerido, 3-100 caracteres, único
- `precio`: Requerido, número positivo, máximo $999,999,999.99
- `categoria`: Máximo 50 caracteres
- `descripcion`: Máximo 1000 caracteres
- `estado`: Solo valores válidos ('Activo', 'Inactivo', 'Suspendido')

### **Solicitudes:**
- `id_servicio`: Requerido, debe existir y estar activo
- `descripcion_solicitud`: Requerido, máximo 500 caracteres
- `direccion_servicio`: Máximo 255 caracteres
- `telefono_contacto`: Máximo 15 caracteres
- `fecha_programada`: Debe ser futura
- `observaciones`: Máximo 500 caracteres

---

## 📊 **Ejemplos de Uso Completo**

### **Flujo Completo de Solicitud de Servicio:**

1. **Listar servicios disponibles:**
```bash
curl -X GET http://localhost:4545/servicios/activos
```

2. **Crear solicitud:**
```bash
curl -X POST http://localhost:4545/solicitudes \
  -H "Content-Type: application/json" \
  -d '{
    "id_servicio": 1,
    "descripcion_solicitud": "Limpieza de oficina",
    "direccion_servicio": "Carrera 15 #93-47",
    "telefono_contacto": "3012345678",
    "fecha_programada": "2025-01-25T09:00:00.000Z"
  }'
```

3. **Ver mis solicitudes:**
```bash
curl -X GET http://localhost:4545/solicitudes/mis-solicitudes
```

4. **Actualizar estado (admin):**
```bash
curl -X PUT http://localhost:4545/solicitudes/1/estado \
  -H "Content-Type: application/json" \
  -d '{
    "nuevo_estado": "Completado",
    "observaciones": "Servicio completado exitosamente"
  }'
```

---

## 🚀 **Instalación y Configuración**

### **1. Ejecutar Script de Base de Datos:**
```bash
mysql -u root -p serviced < base_de_datos/servicios_tables.sql
```

### **2. Instalar Dependencias:**
```bash
npm install
```

### **3. Ejecutar Servidor:**
```bash
npm run dev
```

### **4. Ejecutar Frontend:**
```bash
cd serviced-frontend
npm start
```

---

## 🎯 **Características Implementadas**

✅ **CRUD completo para servicios**
✅ **CRUD completo para solicitudes**
✅ **Sistema de filtros avanzado**
✅ **Validaciones robustas**
✅ **Manejo de errores**
✅ **Interfaz React moderna**
✅ **Sistema de permisos**
✅ **Estadísticas y reportes**
✅ **Triggers de base de datos**
✅ **Optimizaciones de rendimiento**

---

## 📱 **Interfaz de Usuario**

La interfaz incluye:
- **Dashboard de servicios** con filtros
- **Formularios de creación/edición**
- **Lista de solicitudes**
- **Estados visuales**
- **Responsive design**
- **Mensajes de feedback**

---

## 🔧 **Próximas Mejoras Sugeridas**

- [ ] Sistema de notificaciones
- [ ] Calendario de programación
- [ ] Sistema de pagos
- [ ] Evaluaciones y reseñas
- [ ] Chat en tiempo real
- [ ] Reportes avanzados
- [ ] API de terceros
- [ ] Sistema de geolocalización

---

**¡El módulo está listo para usar! 🎉**
