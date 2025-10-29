const express = require('express');
const cors = require('cors');
const rutausuario = require('./vista/usuario/UsuarioRutas');
const rutaPerfil = require('./vista/perfil/PerfilRutas');
const rutaFactura = require('./vista/factura/FacturaRutas');
const rutaDetalle = require('./vista/detalle/DetalleRutas');
const rutaProducto = require('./vista/producto/ProductoRutas');
const rutaServicio = require('./vista/servicio/ServicioRutas');
const rutaSolicitud = require('./vista/solicitud/SolicitudRutas');
const loginControlador = require('./controlador/Usuario/LoginUsuarioContrlador');

// Verificar que el controlador se importó correctamente
console.log('=== VERIFICACIÓN DE IMPORTS ===');
console.log('loginControlador:', typeof loginControlador);
console.log('loginControlador.cerrarSesion:', typeof loginControlador.cerrarSesion);
console.log('==============================');

//const path = require('path');
const app = express();
const PORT = process.env.PORT || 4545;

// Middleware
app.use(cors({
  origin: '*', // Cambiar ['http://tu.com', 'http://yo.com'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'], // Métodos permitidos
  allowedHeaders: ['Content-Type', 'Authorization'], // Encabezados permitidos
  credentials: true // Habilita el envío de credenciales si es necesario
}));

// Middleware para parseo de solicitudes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
//app.use(express.static(path.join(__dirname, 'public')));

app.use('/', rutausuario);
app.use('/perfil', rutaPerfil);
app.use('/facturas', rutaFactura);
app.use('/detalles', rutaDetalle);
app.use('/productos', rutaProducto);
app.use('/servicios', rutaServicio);
app.use('/solicitudes', rutaSolicitud);

// Agregar log antes de registrar la ruta
console.log('Registrando ruta /cerrar-sesion...');
app.post('/cerrar-sesion', loginControlador.cerrarSesion);
console.log('Ruta /cerrar-sesion registrada exitosamente');

// Logs del módulo de servicios
console.log('=== MÓDULO DE GESTIÓN DE SERVICIOS ===');
console.log('✅ Rutas de servicios registradas en /servicios');
console.log('✅ Rutas de solicitudes registradas en /solicitudes');
console.log('📋 Endpoints disponibles:');
console.log('   - GET /servicios - Listar todos los servicios');
console.log('   - POST /servicios - Crear nuevo servicio');
console.log('   - GET /servicios/:id - Obtener servicio por ID');
console.log('   - PUT /servicios/:id - Actualizar servicio');
console.log('   - DELETE /servicios/:id - Eliminar servicio');
console.log('   - POST /solicitudes - Crear solicitud de servicio');
console.log('   - GET /solicitudes - Listar solicitudes');
console.log('   - PUT /solicitudes/:id - Actualizar solicitud');
console.log('=====================================');

// Ruta de prueba
app.get('/test', (req, res) => {
  res.json({ mensaje: 'Servidor funcionando correctamente' });
});
console.log('Ruta de prueba /test registrada');

// Iniciar el servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});