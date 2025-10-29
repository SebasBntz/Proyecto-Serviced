const conexion = require('./bd/conexion');

class SolicitudServicioModelo {
    // Crear una nueva solicitud de servicio
    static async crearSolicitudServicio(datosSolicitud) {
        const {
            id_servicio,
            id_usuario,
            fecha_programada,
            descripcion_solicitud,
            direccion_servicio,
            telefono_contacto,
            observaciones
        } = datosSolicitud;

        const query = `
            INSERT INTO solicitudes_servicios 
            (id_servicio, id_usuario, fecha_programada, descripcion_solicitud, 
             direccion_servicio, telefono_contacto, observaciones) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        const params = [
            id_servicio,
            id_usuario,
            fecha_programada,
            descripcion_solicitud,
            direccion_servicio,
            telefono_contacto,
            observaciones
        ];

        try {
            const result = await conexion.query(query, params);
            return result;
        } catch (error) {
            console.error('Error al crear solicitud de servicio:', error);
            throw error;
        }
    }

    // Obtener todas las solicitudes con información completa
    static async obtenerTodasSolicitudes(filtros = {}) {
        let query = `
            SELECT 
                ss.id,
                ss.id_servicio,
                s.nombre_servicio,
                s.descripcion as descripcion_servicio,
                s.precio,
                s.categoria,
                ss.id_usuario,
                u.nombres as nombre_usuario,
                u.correo as correo_usuario,
                u.telefono as telefono_usuario,
                ss.fecha_solicitud,
                ss.fecha_programada,
                ss.descripcion_solicitud,
                ss.direccion_servicio,
                ss.telefono_contacto,
                ss.estado_solicitud,
                ss.observaciones,
                ss.fecha_actualizacion
            FROM solicitudes_servicios ss
            INNER JOIN servicios s ON ss.id_servicio = s.id
            INNER JOIN usuarios u ON ss.id_usuario = u.id
        `;

        const params = [];
        const condiciones = [];

        // Aplicar filtros
        if (filtros.estado_solicitud) {
            condiciones.push('ss.estado_solicitud = ?');
            params.push(filtros.estado_solicitud);
        }

        if (filtros.id_usuario) {
            condiciones.push('ss.id_usuario = ?');
            params.push(filtros.id_usuario);
        }

        if (filtros.id_servicio) {
            condiciones.push('ss.id_servicio = ?');
            params.push(filtros.id_servicio);
        }

        if (filtros.categoria) {
            condiciones.push('s.categoria = ?');
            params.push(filtros.categoria);
        }

        if (filtros.fecha_desde) {
            condiciones.push('ss.fecha_solicitud >= ?');
            params.push(filtros.fecha_desde);
        }

        if (filtros.fecha_hasta) {
            condiciones.push('ss.fecha_solicitud <= ?');
            params.push(filtros.fecha_hasta);
        }

        if (condiciones.length > 0) {
            query += ' WHERE ' + condiciones.join(' AND ');
        }

        query += ' ORDER BY ss.fecha_solicitud DESC';

        // Aplicar límite si se especifica
        if (filtros.limite) {
            query += ' LIMIT ?';
            params.push(filtros.limite);
        }

        try {
            const solicitudes = await conexion.query(query, params);
            return solicitudes;
        } catch (error) {
            console.error('Error al obtener solicitudes:', error);
            throw error;
        }
    }

    // Obtener solicitudes de un usuario específico
    static async obtenerSolicitudesPorUsuario(id_usuario) {
        const query = `
            SELECT 
                ss.id,
                ss.id_servicio,
                s.nombre_servicio,
                s.descripcion as descripcion_servicio,
                s.precio,
                s.categoria,
                ss.fecha_solicitud,
                ss.fecha_programada,
                ss.descripcion_solicitud,
                ss.direccion_servicio,
                ss.telefono_contacto,
                ss.estado_solicitud,
                ss.observaciones,
                ss.fecha_actualizacion
            FROM solicitudes_servicios ss
            INNER JOIN servicios s ON ss.id_servicio = s.id
            WHERE ss.id_usuario = ?
            ORDER BY ss.fecha_solicitud DESC
        `;

        try {
            const solicitudes = await conexion.query(query, [id_usuario]);
            return solicitudes;
        } catch (error) {
            console.error('Error al obtener solicitudes por usuario:', error);
            throw error;
        }
    }

    // Obtener una solicitud por ID
    static async obtenerSolicitudPorId(id) {
        const query = `
            SELECT 
                ss.id,
                ss.id_servicio,
                s.nombre_servicio,
                s.descripcion as descripcion_servicio,
                s.precio,
                s.categoria,
                ss.id_usuario,
                u.nombres as nombre_usuario,
                u.correo as correo_usuario,
                u.telefono as telefono_usuario,
                ss.fecha_solicitud,
                ss.fecha_programada,
                ss.descripcion_solicitud,
                ss.direccion_servicio,
                ss.telefono_contacto,
                ss.estado_solicitud,
                ss.observaciones,
                ss.fecha_actualizacion
            FROM solicitudes_servicios ss
            INNER JOIN servicios s ON ss.id_servicio = s.id
            INNER JOIN usuarios u ON ss.id_usuario = u.id
            WHERE ss.id = ?
        `;

        try {
            const [solicitud] = await conexion.query(query, [id]);
            return solicitud;
        } catch (error) {
            console.error('Error al obtener solicitud por ID:', error);
            throw error;
        }
    }

    // Actualizar una solicitud
    static async actualizarSolicitud(id, datosActualizacion) {
        const camposPermitidos = [
            'fecha_programada',
            'descripcion_solicitud',
            'direccion_servicio',
            'telefono_contacto',
            'estado_solicitud',
            'observaciones'
        ];

        const campos = [];
        const valores = [];

        // Construir query dinámicamente
        for (const [campo, valor] of Object.entries(datosActualizacion)) {
            if (camposPermitidos.includes(campo) && valor !== undefined) {
                campos.push(`${campo} = ?`);
                valores.push(valor);
            }
        }

        if (campos.length === 0) {
            throw new Error('No hay campos válidos para actualizar');
        }

        const query = `UPDATE solicitudes_servicios SET ${campos.join(', ')} WHERE id = ?`;
        valores.push(id);

        try {
            const result = await conexion.query(query, valores);
            return result;
        } catch (error) {
            console.error('Error al actualizar solicitud:', error);
            throw error;
        }
    }

    // Actualizar estado de una solicitud
    static async actualizarEstadoSolicitud(id, nuevoEstado, observaciones = null) {
        const query = `
            UPDATE solicitudes_servicios 
            SET estado_solicitud = ?, observaciones = ? 
            WHERE id = ?
        `;

        try {
            const result = await conexion.query(query, [nuevoEstado, observaciones, id]);
            return result;
        } catch (error) {
            console.error('Error al actualizar estado de solicitud:', error);
            throw error;
        }
    }

    // Eliminar una solicitud
    static async eliminarSolicitud(id) {
        const query = `DELETE FROM solicitudes_servicios WHERE id = ?`;

        try {
            const result = await conexion.query(query, [id]);
            return result;
        } catch (error) {
            console.error('Error al eliminar solicitud:', error);
            throw error;
        }
    }

    // Verificar si una solicitud existe
    static async verificarSolicitudExiste(id) {
        const query = `SELECT id FROM solicitudes_servicios WHERE id = ?`;

        try {
            const [solicitud] = await conexion.query(query, [id]);
            return !!solicitud;
        } catch (error) {
            console.error('Error al verificar solicitud:', error);
            throw error;
        }
    }

    // Obtener estadísticas de solicitudes
    static async obtenerEstadisticasSolicitudes(filtros = {}) {
        let query = `
            SELECT 
                COUNT(*) as total_solicitudes,
                COUNT(CASE WHEN ss.estado_solicitud = 'Pendiente' THEN 1 END) as solicitudes_pendientes,
                COUNT(CASE WHEN ss.estado_solicitud = 'En Proceso' THEN 1 END) as solicitudes_en_proceso,
                COUNT(CASE WHEN ss.estado_solicitud = 'Completado' THEN 1 END) as solicitudes_completadas,
                COUNT(CASE WHEN ss.estado_solicitud = 'Cancelado' THEN 1 END) as solicitudes_canceladas,
                COUNT(CASE WHEN ss.estado_solicitud = 'Rechazado' THEN 1 END) as solicitudes_rechazadas,
                AVG(s.precio) as precio_promedio_solicitudes
            FROM solicitudes_servicios ss
            INNER JOIN servicios s ON ss.id_servicio = s.id
        `;

        const params = [];
        const condiciones = [];

        // Aplicar filtros
        if (filtros.id_usuario) {
            condiciones.push('ss.id_usuario = ?');
            params.push(filtros.id_usuario);
        }

        if (filtros.fecha_desde) {
            condiciones.push('ss.fecha_solicitud >= ?');
            params.push(filtros.fecha_desde);
        }

        if (filtros.fecha_hasta) {
            condiciones.push('ss.fecha_solicitud <= ?');
            params.push(filtros.fecha_hasta);
        }

        if (condiciones.length > 0) {
            query += ' WHERE ' + condiciones.join(' AND ');
        }

        try {
            const [estadisticas] = await conexion.query(query, params);
            return estadisticas;
        } catch (error) {
            console.error('Error al obtener estadísticas de solicitudes:', error);
            throw error;
        }
    }

    // Obtener solicitudes por estado
    static async obtenerSolicitudesPorEstado(estado, limite = null) {
        let query = `
            SELECT 
                ss.id,
                ss.id_servicio,
                s.nombre_servicio,
                s.categoria,
                s.precio,
                ss.id_usuario,
                u.nombres as nombre_usuario,
                u.correo as correo_usuario,
                ss.fecha_solicitud,
                ss.fecha_programada,
                ss.estado_solicitud,
                ss.observaciones
            FROM solicitudes_servicios ss
            INNER JOIN servicios s ON ss.id_servicio = s.id
            INNER JOIN usuarios u ON ss.id_usuario = u.id
            WHERE ss.estado_solicitud = ?
            ORDER BY ss.fecha_solicitud DESC
        `;

        const params = [estado];

        if (limite) {
            query += ' LIMIT ?';
            params.push(limite);
        }

        try {
            const solicitudes = await conexion.query(query, params);
            return solicitudes;
        } catch (error) {
            console.error('Error al obtener solicitudes por estado:', error);
            throw error;
        }
    }

    // Obtener solicitudes recientes
    static async obtenerSolicitudesRecientes(limite = 10) {
        const query = `
            SELECT 
                ss.id,
                ss.id_servicio,
                s.nombre_servicio,
                s.categoria,
                ss.id_usuario,
                u.nombres as nombre_usuario,
                ss.fecha_solicitud,
                ss.estado_solicitud
            FROM solicitudes_servicios ss
            INNER JOIN servicios s ON ss.id_servicio = s.id
            INNER JOIN usuarios u ON ss.id_usuario = u.id
            ORDER BY ss.fecha_solicitud DESC
            LIMIT ?
        `;

        try {
            const solicitudes = await conexion.query(query, [limite]);
            return solicitudes;
        } catch (error) {
            console.error('Error al obtener solicitudes recientes:', error);
            throw error;
        }
    }

    // Verificar si un usuario puede crear una solicitud para un servicio
    static async verificarDisponibilidadServicio(id_servicio, id_usuario) {
        const query = `
            SELECT 
                s.id,
                s.estado as estado_servicio,
                COUNT(ss.id) as solicitudes_pendientes_usuario
            FROM servicios s
            LEFT JOIN solicitudes_servicios ss ON s.id = ss.id_servicio 
                AND ss.id_usuario = ? 
                AND ss.estado_solicitud IN ('Pendiente', 'En Proceso')
            WHERE s.id = ?
            GROUP BY s.id, s.estado
        `;

        try {
            const [resultado] = await conexion.query(query, [id_usuario, id_servicio]);
            return resultado;
        } catch (error) {
            console.error('Error al verificar disponibilidad del servicio:', error);
            throw error;
        }
    }
}

module.exports = SolicitudServicioModelo;
