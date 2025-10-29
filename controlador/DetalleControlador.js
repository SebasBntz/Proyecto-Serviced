const DetalleModelo = require('../modelo/DetalleModelo');

class DetalleControlador {
    // Crear un nuevo detalle
    async crearDetalle(req, res) {
        try {
            const { idFactura, idregProducto, cantidad, precioUnitario, subtotal } = req.body;
            
            // Validaciones básicas
            if (!idFactura || !idregProducto || !cantidad || !precioUnitario) {
                return res.status(400).json({
                    error: 'Todos los campos son obligatorios: idFactura, idregProducto, cantidad, precioUnitario'
                });
            }

            const detalleData = {
                idFactura,
                idregProducto,
                cantidad,
                precioUnitario,
                subtotal: subtotal || (precioUnitario * cantidad) // Calcular si no se proporciona
            };

            const detalleCreado = await DetalleModelo.crearDetalle(detalleData);
            
            res.status(201).json({
                mensaje: 'Detalle creado exitosamente',
                detalle: detalleCreado
            });

        } catch (error) {
            console.error('Error al crear detalle:', error);
            
            // Manejar errores específicos del trigger
            if (error.message && error.message.includes('Stock insuficiente')) {
                return res.status(400).json({
                    error: error.message
                });
            }
            
            res.status(500).json({
                error: 'Error interno del servidor al crear el detalle'
            });
        }
    }

    // Obtener detalles por factura
    async obtenerDetallesPorFactura(req, res) {
        try {
            const { idFactura } = req.params;
            
            if (!idFactura) {
                return res.status(400).json({
                    error: 'ID de factura es requerido'
                });
            }

            const detalles = await DetalleModelo.obtenerDetallesPorFactura(idFactura);
            
            res.json({
                detalles
            });

        } catch (error) {
            console.error('Error al obtener detalles:', error);
            res.status(500).json({
                error: 'Error interno del servidor al obtener los detalles'
            });
        }
    }

    // Obtener un detalle específico
    async obtenerDetalle(req, res) {
        try {
            const { idDetalles } = req.params;
            
            if (!idDetalles) {
                return res.status(400).json({
                    error: 'ID de detalle es requerido'
                });
            }

            const detalle = await DetalleModelo.obtenerDetalle(idDetalles);
            
            if (!detalle) {
                return res.status(404).json({
                    error: 'Detalle no encontrado'
                });
            }

            res.json({
                detalle
            });

        } catch (error) {
            console.error('Error al obtener detalle:', error);
            res.status(500).json({
                error: 'Error interno del servidor al obtener el detalle'
            });
        }
    }

    // Actualizar cantidad de un detalle
    async actualizarCantidadDetalle(req, res) {
        try {
            const { idDetalles } = req.params;
            const { cantidad } = req.body;
            
            if (!idDetalles || !cantidad) {
                return res.status(400).json({
                    error: 'ID de detalle y cantidad son requeridos'
                });
            }

            const detalleActualizado = await DetalleModelo.actualizarCantidadDetalle(idDetalles, cantidad);
            
            if (!detalleActualizado) {
                return res.status(404).json({
                    error: 'Detalle no encontrado'
                });
            }

            res.json({
                mensaje: 'Cantidad de detalle actualizada exitosamente',
                detalle: detalleActualizado
            });

        } catch (error) {
            console.error('Error al actualizar cantidad de detalle:', error);
            
            // Manejar errores específicos del trigger
            if (error.message && error.message.includes('Stock insuficiente')) {
                return res.status(400).json({
                    error: error.message
                });
            }
            
            res.status(500).json({
                error: 'Error interno del servidor al actualizar el detalle'
            });
        }
    }

    // Eliminar un detalle
    async eliminarDetalle(req, res) {
        try {
            const { idDetalles } = req.params;
            
            if (!idDetalles) {
                return res.status(400).json({
                    error: 'ID de detalle es requerido'
                });
            }

            const detalleEliminado = await DetalleModelo.eliminarDetalle(idDetalles);
            
            if (!detalleEliminado) {
                return res.status(404).json({
                    error: 'Detalle no encontrado'
                });
            }

            res.json({
                mensaje: 'Detalle eliminado exitosamente',
                detalle: detalleEliminado
            });

        } catch (error) {
            console.error('Error al eliminar detalle:', error);
            res.status(500).json({
                error: 'Error interno del servidor al eliminar el detalle'
            });
        }
    }
}

module.exports = new DetalleControlador(); 