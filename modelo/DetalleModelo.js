const conexion = require('./bd/conexion');

class DetalleModelo {
    // Crear un nuevo detalle
    async crearDetalle(detalleData) {
        try {
            const { idFactura, idregProducto, cantidad, precioUnitario, subtotal } = detalleData;
            
            const query = `
                INSERT INTO detalles (idFactura, idregProducto, cantidad, precioUnitario, subtotal) 
                VALUES (?, ?, ?, ?, ?)
            `;
            
            const resultado = await conexion.query(query, [idFactura, idregProducto, cantidad, precioUnitario, subtotal]);
            
            // Obtener el detalle creado
            const detalleCreado = await this.obtenerDetalle(resultado.insertId);
            
            return detalleCreado;
            
        } catch (error) {
            console.error('Error en DetalleModelo.crearDetalle:', error);
            throw error;
        }
    }

    // Obtener un detalle por ID
    async obtenerDetalle(idDetalles) {
        try {
            const query = `
                SELECT d.*, 
                       f.fecha as fechaFactura,
                       f.estado as estadoFactura,
                       rp.precioVenta,
                       p.producto as nombreProducto
                FROM detalles d
                INNER JOIN facturas f ON d.idFactura = f.idFactura
                INNER JOIN regproductos rp ON d.idregProducto = rp.idregProducto
                INNER JOIN productos p ON rp.idproducto = p.idProducto
                WHERE d.idDetalles = ?
            `;
            
            const filas = await conexion.query(query, [idDetalles]);
            
            if (filas.length === 0) {
                return null;
            }
            
            return filas[0];
            
        } catch (error) {
            console.error('Error en DetalleModelo.obtenerDetalle:', error);
            throw error;
        }
    }

    // Obtener detalles por factura
    async obtenerDetallesPorFactura(idFactura) {
        try {
            const query = `
                SELECT d.*, 
                       rp.precioVenta,
                       p.producto as nombreProducto,
                       p.descripcion as descripcionProducto
                FROM detalles d
                INNER JOIN regproductos rp ON d.idregProducto = rp.idregProducto
                INNER JOIN productos p ON rp.idproducto = p.idProducto
                WHERE d.idFactura = ?
                ORDER BY d.idDetalles
            `;
            
            const filas = await conexion.query(query, [idFactura]);
            
            return filas;
            
        } catch (error) {
            console.error('Error en DetalleModelo.obtenerDetallesPorFactura:', error);
            throw error;
        }
    }

    // Obtener todos los detalles
    async obtenerTodosDetalles() {
        try {
            const query = `
                SELECT d.*, 
                       f.fecha as fechaFactura,
                       f.estado as estadoFactura,
                       u.nombres as nombreUsuario,
                       rp.precioVenta,
                       p.producto as nombreProducto
                FROM detalles d
                INNER JOIN facturas f ON d.idFactura = f.idFactura
                INNER JOIN usuarios u ON f.idUsuario = u.id
                INNER JOIN regproductos rp ON d.idregProducto = rp.idregProducto
                INNER JOIN productos p ON rp.idproducto = p.idProducto
                ORDER BY d.idDetalles DESC
            `;
            
            const filas = await conexion.query(query);
            
            return filas;
            
        } catch (error) {
            console.error('Error en DetalleModelo.obtenerTodosDetalles:', error);
            throw error;
        }
    }

    // Actualizar cantidad de un detalle
    async actualizarCantidadDetalle(idDetalles, cantidad) {
        try {
            const query = `
                UPDATE detalles 
                SET cantidad = ?, subtotal = precioUnitario * ? 
                WHERE idDetalles = ?
            `;
            
            const resultado = await conexion.query(query, [cantidad, cantidad, idDetalles]);
            
            if (resultado.affectedRows === 0) {
                return null;
            }
            
            // Obtener el detalle actualizado
            const detalleActualizado = await this.obtenerDetalle(idDetalles);
            
            return detalleActualizado;
            
        } catch (error) {
            console.error('Error en DetalleModelo.actualizarCantidadDetalle:', error);
            throw error;
        }
    }

    // Actualizar precio unitario de un detalle
    async actualizarPrecioUnitarioDetalle(idDetalles, precioUnitario) {
        try {
            const query = `
                UPDATE detalles 
                SET precioUnitario = ?, subtotal = ? * cantidad 
                WHERE idDetalles = ?
            `;
            
            const resultado = await conexion.query(query, [precioUnitario, precioUnitario, idDetalles]);
            
            if (resultado.affectedRows === 0) {
                return null;
            }
            
            // Obtener el detalle actualizado
            const detalleActualizado = await this.obtenerDetalle(idDetalles);
            
            return detalleActualizado;
            
        } catch (error) {
            console.error('Error en DetalleModelo.actualizarPrecioUnitarioDetalle:', error);
            throw error;
        }
    }

    // Eliminar un detalle
    async eliminarDetalle(idDetalles) {
        try {
            const query = `DELETE FROM detalles WHERE idDetalles = ?`;
            
            const resultado = await conexion.query(query, [idDetalles]);
            
            if (resultado.affectedRows === 0) {
                return null;
            }
            
            return { idDetalles, mensaje: 'Detalle eliminado exitosamente' };
            
        } catch (error) {
            console.error('Error en DetalleModelo.eliminarDetalle:', error);
            throw error;
        }
    }

    // Obtener resumen de ventas por producto
    async obtenerResumenVentasPorProducto() {
        try {
            const query = `
                SELECT 
                    p.producto as nombreProducto,
                    SUM(d.cantidad) as totalVendido,
                    SUM(d.subtotal) as totalIngresos,
                    AVG(d.precioUnitario) as precioPromedio
                FROM detalles d
                INNER JOIN regproductos rp ON d.idregProducto = rp.idregProducto
                INNER JOIN productos p ON rp.idproducto = p.idProducto
                GROUP BY p.idProducto, p.producto
                ORDER BY totalIngresos DESC
            `;
            
            const filas = await conexion.query(query);
            
            return filas;
            
        } catch (error) {
            console.error('Error en DetalleModelo.obtenerResumenVentasPorProducto:', error);
            throw error;
        }
    }
}

module.exports = new DetalleModelo(); 