const express = require('express');
const ServicioControlador = require('../../controlador/ServicioControlador');
const router = express.Router();

// ========================================
// RUTAS PARA GESTIÓN DE SERVICIOS
// ========================================

// Crear un nuevo servicio (POST /api/servicios)
router.post('/', ServicioControlador.crearServicio);

// Obtener todos los servicios (GET /api/servicios)
router.get('/', ServicioControlador.obtenerServicios);

// Obtener servicios activos (GET /api/servicios/activos)
router.get('/activos', ServicioControlador.obtenerServiciosActivos);

// Obtener categorías disponibles (GET /api/servicios/categorias)
router.get('/categorias', ServicioControlador.obtenerCategorias);

// Obtener estadísticas de servicios (GET /api/servicios/estadisticas)
router.get('/estadisticas', ServicioControlador.obtenerEstadisticas);

// Obtener servicios populares (GET /api/servicios/populares)
router.get('/populares', ServicioControlador.obtenerServiciosPopulares);

// Buscar servicios por nombre (GET /api/servicios/buscar)
router.get('/buscar', ServicioControlador.buscarServicios);

// Obtener servicios por categoría (GET /api/servicios/categoria/:categoria)
router.get('/categoria/:categoria', ServicioControlador.obtenerServiciosPorCategoria);

// Obtener un servicio específico (GET /api/servicios/:id)
router.get('/:id', ServicioControlador.obtenerServicioPorId);

// Actualizar un servicio (PUT /api/servicios/:id)
router.put('/:id', ServicioControlador.actualizarServicio);

// Eliminar un servicio (DELETE /api/servicios/:id)
router.delete('/:id', ServicioControlador.eliminarServicio);

module.exports = router;
