const conexion = require('./bd/conexion');

class ServicioModelo {
    // Crear un nuevo servicio
    static async crearServicio(nombre_servicio, descripcion, precio, categoria = 'General') {
        const query = `
            INSERT INTO servicios (nombre_servicio, descripcion, precio, categoria) 
            VALUES (?, ?, ?, ?)
        `;
        const params = [nombre_servicio, descripcion, precio, categoria];
        
        try {
            const result = await conexion.query(query, params);
            return result;
        } catch (error) {
            console.error('Error al crear servicio:', error);
            throw error;
        }
    }

    // Obtener todos los servicios
    static async obtenerTodosServicios(filtros = {}) {
        let query = `
            SELECT s.*, 
                   COUNT(ss.id) as total_solicitudes,
                   COUNT(CASE WHEN ss.estado_solicitud = 'Completado' THEN 1 END) as solicitudes_completadas
            FROM servicios s
            LEFT JOIN solicitudes_servicios ss ON s.id = ss.id_servicio
        `;
        
        const params = [];
        const condiciones = [];

        // Aplicar filtros
        if (filtros.estado) {
            condiciones.push('s.estado = ?');
            params.push(filtros.estado);
        }

        if (filtros.categoria) {
            condiciones.push('s.categoria = ?');
            params.push(filtros.categoria);
        }

        if (filtros.nombre) {
            condiciones.push('s.nombre_servicio LIKE ?');
            params.push(`%${filtros.nombre}%`);
        }

        if (filtros.precio_min) {
            condiciones.push('s.precio >= ?');
            params.push(filtros.precio_min);
        }

        if (filtros.precio_max) {
            condiciones.push('s.precio <= ?');
            params.push(filtros.precio_max);
        }

        if (condiciones.length > 0) {
            query += ' WHERE ' + condiciones.join(' AND ');
        }

        query += ' GROUP BY s.id ORDER BY s.fecha_creacion DESC';

        try {
            const servicios = await conexion.query(query, params);
            return servicios;
        } catch (error) {
            console.error('Error al obtener servicios:', error);
            throw error;
        }
    }

    // Obtener servicios activos
    static async obtenerServiciosActivos() {
        const query = `
            SELECT s.*, 
                   COUNT(ss.id) as total_solicitudes
            FROM servicios s
            LEFT JOIN solicitudes_servicios ss ON s.id = ss.id_servicio
            WHERE s.estado = 'Activo'
            GROUP BY s.id
            ORDER BY s.nombre_servicio ASC
        `;

        try {
            const servicios = await conexion.query(query);
            return servicios;
        } catch (error) {
            console.error('Error al obtener servicios activos:', error);
            throw error;
        }
    }

    // Obtener un servicio por ID
    static async obtenerServicioPorId(id) {
        const query = `
            SELECT s.*, 
                   COUNT(ss.id) as total_solicitudes,
                   COUNT(CASE WHEN ss.estado_solicitud = 'Completado' THEN 1 END) as solicitudes_completadas,
                   COUNT(CASE WHEN ss.estado_solicitud = 'Pendiente' THEN 1 END) as solicitudes_pendientes
            FROM servicios s
            LEFT JOIN solicitudes_servicios ss ON s.id = ss.id_servicio
            WHERE s.id = ?
            GROUP BY s.id
        `;

        try {
            const [servicio] = await conexion.query(query, [id]);
            return servicio;
        } catch (error) {
            console.error('Error al obtener servicio por ID:', error);
            throw error;
        }
    }

    // Obtener servicios por categoría
    static async obtenerServiciosPorCategoria(categoria) {
        const query = `
            SELECT s.*, 
                   COUNT(ss.id) as total_solicitudes
            FROM servicios s
            LEFT JOIN solicitudes_servicios ss ON s.id = ss.id_servicio
            WHERE s.categoria = ? AND s.estado = 'Activo'
            GROUP BY s.id
            ORDER BY s.nombre_servicio ASC
        `;

        try {
            const servicios = await conexion.query(query, [categoria]);
            return servicios;
        } catch (error) {
            console.error('Error al obtener servicios por categoría:', error);
            throw error;
        }
    }

    // Buscar servicios por nombre
    static async buscarServicios(nombre) {
        const query = `
            SELECT s.*, 
                   COUNT(ss.id) as total_solicitudes
            FROM servicios s
            LEFT JOIN solicitudes_servicios ss ON s.id = ss.id_servicio
            WHERE s.nombre_servicio LIKE ? AND s.estado = 'Activo'
            GROUP BY s.id
            ORDER BY s.nombre_servicio ASC
        `;

        try {
            const servicios = await conexion.query(query, [`%${nombre}%`]);
            return servicios;
        } catch (error) {
            console.error('Error al buscar servicios:', error);
            throw error;
        }
    }

    // Actualizar un servicio
    static async actualizarServicio(id, datosActualizacion) {
        const camposPermitidos = ['nombre_servicio', 'descripcion', 'precio', 'categoria', 'estado'];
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

        const query = `UPDATE servicios SET ${campos.join(', ')} WHERE id = ?`;
        valores.push(id);

        try {
            const result = await conexion.query(query, valores);
            return result;
        } catch (error) {
            console.error('Error al actualizar servicio:', error);
            throw error;
        }
    }

    // Eliminar un servicio (eliminación lógica)
    static async eliminarServicio(id) {
        const query = `UPDATE servicios SET estado = 'Inactivo' WHERE id = ?`;

        try {
            const result = await conexion.query(query, [id]);
            return result;
        } catch (error) {
            console.error('Error al eliminar servicio:', error);
            throw error;
        }
    }

    // Eliminar un servicio permanentemente
    static async eliminarServicioPermanente(id) {
        const query = `DELETE FROM servicios WHERE id = ?`;

        try {
            const result = await conexion.query(query, [id]);
            return result;
        } catch (error) {
            console.error('Error al eliminar servicio permanentemente:', error);
            throw error;
        }
    }

    // Verificar si un servicio existe
    static async verificarServicioExiste(id) {
        const query = `SELECT id FROM servicios WHERE id = ?`;

        try {
            const [servicio] = await conexion.query(query, [id]);
            return !!servicio;
        } catch (error) {
            console.error('Error al verificar servicio:', error);
            throw error;
        }
    }

    // Verificar si el nombre del servicio ya existe
    static async verificarNombreServicioExiste(nombre_servicio, idExcluir = null) {
        let query = `SELECT id FROM servicios WHERE nombre_servicio = ?`;
        const params = [nombre_servicio];

        if (idExcluir) {
            query += ' AND id != ?';
            params.push(idExcluir);
        }

        try {
            const [servicio] = await conexion.query(query, params);
            return !!servicio;
        } catch (error) {
            console.error('Error al verificar nombre de servicio:', error);
            throw error;
        }
    }

    // Obtener categorías disponibles
    static async obtenerCategorias() {
        const query = `
            SELECT categoria, COUNT(*) as cantidad_servicios
            FROM servicios 
            WHERE estado = 'Activo'
            GROUP BY categoria
            ORDER BY categoria ASC
        `;

        try {
            const categorias = await conexion.query(query);
            return categorias;
        } catch (error) {
            console.error('Error al obtener categorías:', error);
            throw error;
        }
    }

    // Obtener estadísticas de servicios
    static async obtenerEstadisticas() {
        const query = `
            SELECT 
                COUNT(*) as total_servicios,
                COUNT(CASE WHEN estado = 'Activo' THEN 1 END) as servicios_activos,
                COUNT(CASE WHEN estado = 'Inactivo' THEN 1 END) as servicios_inactivos,
                COUNT(CASE WHEN estado = 'Suspendido' THEN 1 END) as servicios_suspendidos,
                AVG(precio) as precio_promedio,
                MIN(precio) as precio_minimo,
                MAX(precio) as precio_maximo,
                COUNT(DISTINCT categoria) as categorias_disponibles
            FROM servicios
        `;

        try {
            const [estadisticas] = await conexion.query(query);
            return estadisticas;
        } catch (error) {
            console.error('Error al obtener estadísticas:', error);
            throw error;
        }
    }

    // Obtener servicios más populares
    static async obtenerServiciosPopulares(limite = 10) {
        const query = `
            SELECT 
                s.id,
                s.nombre_servicio,
                s.categoria,
                s.precio,
                COUNT(ss.id) as total_solicitudes,
                COUNT(CASE WHEN ss.estado_solicitud = 'Completado' THEN 1 END) as solicitudes_completadas
            FROM servicios s
            LEFT JOIN solicitudes_servicios ss ON s.id = ss.id_servicio
            WHERE s.estado = 'Activo'
            GROUP BY s.id, s.nombre_servicio, s.categoria, s.precio
            ORDER BY total_solicitudes DESC, s.nombre_servicio ASC
            LIMIT ?
        `;

        try {
            const servicios = await conexion.query(query, [limite]);
            return servicios;
        } catch (error) {
            console.error('Error al obtener servicios populares:', error);
            throw error;
        }
    }
}

module.exports = ServicioModelo;
