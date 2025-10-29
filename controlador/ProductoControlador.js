const ProductoModelo = require('../modelo/ProductoModelo');

class ProductoControlador {
    // Obtener todos los productos disponibles
    async obtenerProductosDisponibles(req, res) {
        try {
            const productos = await ProductoModelo.obtenerProductosDisponibles();
            
            res.json({
                productos
            });

        } catch (error) {
            console.error('Error al obtener productos:', error);
            res.status(500).json({
                error: 'Error interno del servidor al obtener los productos'
            });
        }
    }

    // Obtener un producto específico
    async obtenerProducto(req, res) {
        try {
            const { idregProducto } = req.params;
            
            if (!idregProducto) {
                return res.status(400).json({
                    error: 'ID de producto es requerido'
                });
            }

            const producto = await ProductoModelo.obtenerProducto(idregProducto);
            
            if (!producto) {
                return res.status(404).json({
                    error: 'Producto no encontrado'
                });
            }

            res.json({
                producto
            });

        } catch (error) {
            console.error('Error al obtener producto:', error);
            res.status(500).json({
                error: 'Error interno del servidor al obtener el producto'
            });
        }
    }

    // Obtener productos por categoría
    async obtenerProductosPorCategoria(req, res) {
        try {
            const { categoria } = req.params;
            
            if (!categoria) {
                return res.status(400).json({
                    error: 'Categoría es requerida'
                });
            }

            const productos = await ProductoModelo.obtenerProductosPorCategoria(categoria);
            
            res.json({
                productos
            });

        } catch (error) {
            console.error('Error al obtener productos por categoría:', error);
            res.status(500).json({
                error: 'Error interno del servidor al obtener los productos'
            });
        }
    }

    // Buscar productos por nombre
    async buscarProductos(req, res) {
        try {
            const { nombre } = req.query;
            
            if (!nombre) {
                return res.status(400).json({
                    error: 'Nombre de producto es requerido'
                });
            }

            const productos = await ProductoModelo.buscarProductos(nombre);
            
            res.json({
                productos
            });

        } catch (error) {
            console.error('Error al buscar productos:', error);
            res.status(500).json({
                error: 'Error interno del servidor al buscar productos'
            });
        }
    }

    // Obtener productos con stock bajo
    async obtenerProductosStockBajo(req, res) {
        try {
            const { limite = 10 } = req.query;
            
            const productos = await ProductoModelo.obtenerProductosStockBajo(limite);
            
            res.json({
                productos
            });

        } catch (error) {
            console.error('Error al obtener productos con stock bajo:', error);
            res.status(500).json({
                error: 'Error interno del servidor al obtener productos con stock bajo'
            });
        }
    }
}

module.exports = new ProductoControlador(); 