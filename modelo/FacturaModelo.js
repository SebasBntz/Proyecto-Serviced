const conexion = require('./bd/conexion');

class FacturaModelo {
    // Crear una nueva factura
    async crearFactura(facturaData) {
        try {
            const { idUsuario, fecha, estado } = facturaData;
            
            const query = `
                INSERT INTO facturas (idUsuario, fecha, estado) 
                VALUES (?, ?, ?)
            `;
            
            const resultado = await conexion.query(query, [idUsuario, fecha, estado]);
            
            // Obtener la factura creada
            const facturaCreada = await this.obtenerFactura(resultado.insertId);
            
            return facturaCreada;
            
        } catch (error) {
            console.error('Error en FacturaModelo.crearFactura:', error);
            throw error;
        }
    }

    // Obtener una factura por ID
    async obtenerFactura(idFactura) {
        try {
            const query = `
                SELECT f.*, u.nombres as nombreUsuario, u.correo as correoUsuario
                FROM facturas f
                INNER JOIN usuarios u ON f.idUsuario = u.id
                WHERE f.idFactura = ?
            `;
            
            const filas = await conexion.query(query, [idFactura]);
            
            if (filas.length === 0) {
                return null;
            }
            
            return filas[0];
            
        } catch (error) {
            console.error('Error en FacturaModelo.obtenerFactura:', error);
            throw error;
        }
    }

    // Obtener facturas por usuario
    async obtenerFacturasPorUsuario(idUsuario) {
        try {
            const query = `
                SELECT f.*, u.nombres as nombreUsuario, u.correo as correoUsuario
                FROM facturas f
                INNER JOIN usuarios u ON f.idUsuario = u.id
                WHERE f.idUsuario = ?
                ORDER BY f.fecha DESC
            `;
            
            const filas = await conexion.query(query, [idUsuario]);
            
            return filas;
            
        } catch (error) {
            console.error('Error en FacturaModelo.obtenerFacturasPorUsuario:', error);
            throw error;
        }
    }

    // Obtener todas las facturas
    async obtenerTodasFacturas() {
        try {
            const query = `
                SELECT f.*, u.nombres as nombreUsuario, u.correo as correoUsuario
                FROM facturas f
                INNER JOIN usuarios u ON f.idUsuario = u.id
                ORDER BY f.fecha DESC
            `;
            
            const filas = await conexion.query(query);
            
            return filas;
            
        } catch (error) {
            console.error('Error en FacturaModelo.obtenerTodasFacturas:', error);
            throw error;
        }
    }

    // Actualizar estado de factura
    async actualizarEstadoFactura(idFactura, estado) {
        try {
            const query = `
                UPDATE facturas 
                SET estado = ? 
                WHERE idFactura = ?
            `;
            
            const resultado = await conexion.query(query, [estado, idFactura]);
            
            if (resultado.affectedRows === 0) {
                return null;
            }
            
            // Obtener la factura actualizada
            const facturaActualizada = await this.obtenerFactura(idFactura);
            
            return facturaActualizada;
            
        } catch (error) {
            console.error('Error en FacturaModelo.actualizarEstadoFactura:', error);
            throw error;
        }
    }

    // Eliminar una factura
    async eliminarFactura(idFactura) {
        try {
            const query = `DELETE FROM facturas WHERE idFactura = ?`;
            
            const resultado = await conexion.query(query, [idFactura]);
            
            if (resultado.affectedRows === 0) {
                return null;
            }
            
            return { idFactura, mensaje: 'Factura eliminada exitosamente' };
            
        } catch (error) {
            console.error('Error en FacturaModelo.eliminarFactura:', error);
            throw error;
        }
    }
}

module.exports = new FacturaModelo(); 