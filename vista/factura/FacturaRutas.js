const express = require('express');
const router = express.Router();
const facturaControlador = require('../../controlador/FacturaControlador');

// Ruta para crear una nueva factura
router.post('/', facturaControlador.crearFactura);

// Ruta para obtener una factura específica
router.get('/:idFactura', facturaControlador.obtenerFactura);

// Ruta para obtener facturas por usuario
router.get('/usuario/:idUsuario', facturaControlador.obtenerFacturasPorUsuario);

// Ruta para actualizar el estado de una factura
router.put('/:idFactura/estado', facturaControlador.actualizarEstadoFactura);

module.exports = router; 