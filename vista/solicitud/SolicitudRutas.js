const express = require('express');
const SolicitudServicioControlador = require('../../controlador/SolicitudServicioControlador');
const router = express.Router();

// ========================================
// RUTAS PARA GESTIÓN DE SOLICITUDES DE SERVICIOS
// ========================================

// Crear una nueva solicitud de servicio (POST /api/solicitudes)
router.post('/', SolicitudServicioControlador.crearSolicitudServicio);

// Obtener todas las solicitudes (GET /api/solicitudes)
router.get('/', SolicitudServicioControlador.obtenerSolicitudes);

// Obtener estadísticas de solicitudes (GET /api/solicitudes/estadisticas)
router.get('/estadisticas', SolicitudServicioControlador.obtenerEstadisticas);

// Obtener solicitudes recientes (GET /api/solicitudes/recientes)
router.get('/recientes', SolicitudServicioControlador.obtenerSolicitudesRecientes);

// Obtener solicitudes por estado (GET /api/solicitudes/estado/:estado)
router.get('/estado/:estado', SolicitudServicioControlador.obtenerSolicitudesPorEstado);

// Obtener solicitudes de un usuario específico (GET /api/solicitudes/usuario/:id_usuario)
router.get('/usuario/:id_usuario', SolicitudServicioControlador.obtenerSolicitudesPorUsuario);

// Obtener solicitudes del usuario autenticado (GET /api/solicitudes/mis-solicitudes)
router.get('/mis-solicitudes', SolicitudServicioControlador.obtenerSolicitudesPorUsuario);

// Obtener una solicitud específica (GET /api/solicitudes/:id)
router.get('/:id', SolicitudServicioControlador.obtenerSolicitudPorId);

// Actualizar una solicitud (PUT /api/solicitudes/:id)
router.put('/:id', SolicitudServicioControlador.actualizarSolicitud);

// Actualizar estado de una solicitud (PUT /api/solicitudes/:id/estado)
router.put('/:id/estado', SolicitudServicioControlador.actualizarEstadoSolicitud);

// Eliminar una solicitud (DELETE /api/solicitudes/:id)
router.delete('/:id', SolicitudServicioControlador.eliminarSolicitud);

module.exports = router;
