const express = require('express');
const router = express.Router();
const detalleControlador = require('../../controlador/DetalleControlador');

// Ruta para crear un nuevo detalle
router.post('/', detalleControlador.crearDetalle);

// Ruta para obtener detalles por factura
router.get('/factura/:idFactura', detalleControlador.obtenerDetallesPorFactura);

// Ruta para obtener un detalle específico
router.get('/:idDetalles', detalleControlador.obtenerDetalle);

// Ruta para actualizar la cantidad de un detalle
router.put('/:idDetalles/cantidad', detalleControlador.actualizarCantidadDetalle);

// Ruta para eliminar un detalle
router.delete('/:idDetalles', detalleControlador.eliminarDetalle);

module.exports = router; 