const FacturaModelo = require('../modelo/FacturaModelo');
const DetalleModelo = require('../modelo/DetalleModelo'); // Importa el modelo de detalles

class FacturaControlador {
    // Crear una nueva factura
    async crearFactura(req, res) {
        try {
            const { idUsuario, fecha, estado, productos } = req.body;
            // productos: [{ idregProducto, cantidad, precioUnitario }]

            if (!idUsuario || !fecha || !estado) {
                return res.status(400).json({
                    error: 'Todos los campos son obligatorios: idUsuario, fecha, estado'
                });
            }

            // Productos son opcionales: si vienen, se insertan; si no, solo se crea la factura

            const facturaData = {
                idUsuario,
                fecha,
                estado
            };

            const facturaCreada = await FacturaModelo.crearFactura(facturaData);

            // Insertar detalles de productos comprados si se enviaron
            const detallesCreados = [];
            if (Array.isArray(productos) && productos.length > 0) {
                for (const producto of productos) {
                    if (!producto.idregProducto || !producto.cantidad || !producto.precioUnitario) {
                        continue;
                    }
                    const detalleData = {
                        idFactura: facturaCreada.idFactura,
                        idregProducto: producto.idregProducto,
                        cantidad: producto.cantidad,
                        precioUnitario: producto.precioUnitario,
                        subtotal: producto.precioUnitario * producto.cantidad
                    };
                    const detalleCreado = await DetalleModelo.crearDetalle(detalleData);
                    detallesCreados.push(detalleCreado);
                }
            }

            res.status(201).json({
                mensaje: 'Factura y detalles creados exitosamente',
                factura: facturaCreada,
                detalles: detallesCreados
            });

        } catch (error) {
            console.error('Error al crear factura:', error);
            res.status(500).json({
                error: 'Error interno del servidor al crear la factura'
            });
        }
    }

    // Obtener facturas por usuario
    async obtenerFacturasPorUsuario(req, res) {
        try {
            const { idUsuario } = req.params;

            if (!idUsuario) {
                return res.status(400).json({
                    error: 'ID de usuario es requerido'
                });
            }

            const facturas = await FacturaModelo.obtenerFacturasPorUsuario(idUsuario);

            res.json({
                facturas
            });

        } catch (error) {
            console.error('Error al obtener facturas:', error);
            res.status(500).json({
                error: 'Error interno del servidor al obtener las facturas'
            });
        }
    }

    // Obtener una factura específica
    async obtenerFactura(req, res) {
        try {
            const { idFactura } = req.params;

            if (!idFactura) {
                return res.status(400).json({
                    error: 'ID de factura es requerido'
                });
            }

            const factura = await FacturaModelo.obtenerFactura(idFactura);

            if (!factura) {
                return res.status(404).json({
                    error: 'Factura no encontrada'
                });
            }

            res.json({
                factura
            });

        } catch (error) {
            console.error('Error al obtener factura:', error);
            res.status(500).json({
                error: 'Error interno del servidor al obtener la factura'
            });
        }
    }

    // Actualizar estado de factura
    async actualizarEstadoFactura(req, res) {
        try {
            const { idFactura } = req.params;
            const { estado } = req.body;

            if (!idFactura || !estado) {
                return res.status(400).json({
                    error: 'ID de factura y estado son requeridos'
                });
            }

            const facturaActualizada = await FacturaModelo.actualizarEstadoFactura(idFactura, estado);

            if (!facturaActualizada) {
                return res.status(404).json({
                    error: 'Factura no encontrada'
                });
            }

            res.json({
                mensaje: 'Estado de factura actualizado exitosamente',
                factura: facturaActualizada
            });

        } catch (error) {
            console.error('Error al actualizar estado de factura:', error);
            res.status(500).json({
                error: 'Error interno del servidor al actualizar la factura'
            });
        }
    }
}

module.exports = new FacturaControlador;