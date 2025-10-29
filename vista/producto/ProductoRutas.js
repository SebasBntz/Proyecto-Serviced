const express = require('express');
const router = express.Router();
const productoControlador = require('../../controlador/ProductoControlador');

// Ruta para obtener todos los productos disponibles
router.get('/', productoControlador.obtenerProductosDisponibles);

// Ruta para obtener un producto específico
router.get('/:idregProducto', productoControlador.obtenerProducto);

// Ruta para obtener productos por categoría
router.get('/categoria/:categoria', productoControlador.obtenerProductosPorCategoria);

// Ruta para buscar productos por nombre
router.get('/buscar', productoControlador.buscarProductos);

// Ruta para obtener productos con stock bajo
router.get('/stock-bajo', productoControlador.obtenerProductosStockBajo);

module.exports = router; 