const SolicitudServicioModelo = require('../modelo/SolicitudServicioModelo');
const ServicioModelo = require('../modelo/ServicioModelo');

class SolicitudServicioControlador {
    // Crear una nueva solicitud de servicio
    static async crearSolicitudServicio(req, res) {
        try {
            const {
                id_servicio,
                fecha_programada,
                descripcion_solicitud,
                direccion_servicio,
                telefono_contacto,
                observaciones
            } = req.body;

            // Obtener ID del usuario desde el token o sesión
            const id_usuario = req.user?.id || req.body.id_usuario;

            if (!id_usuario) {
                return res.status(401).json({
                    success: false,
                    error: 'Usuario no autenticado'
                });
            }

            // Validaciones
            const errorValidacion = SolicitudServicioControlador.validarDatosSolicitud(req.body);
            if (errorValidacion) {
                return res.status(400).json({
                    success: false,
                    error: errorValidacion
                });
            }

            // Verificar que el servicio existe y está activo
            const servicio = await ServicioModelo.obtenerServicioPorId(id_servicio);
            if (!servicio || servicio.estado !== 'Activo') {
                return res.status(400).json({
                    success: false,
                    error: 'El servicio seleccionado no está disponible'
                });
            }

            // Verificar disponibilidad del servicio para el usuario
            const disponibilidad = await SolicitudServicioModelo.verificarDisponibilidadServicio(id_servicio, id_usuario);
            if (disponibilidad.solicitudes_pendientes_usuario > 0) {
                return res.status(400).json({
                    success: false,
                    error: 'Ya tienes una solicitud pendiente o en proceso para este servicio'
                });
            }

            // Crear la solicitud
            const datosSolicitud = {
                id_servicio,
                id_usuario,
                fecha_programada,
                descripcion_solicitud,
                direccion_servicio,
                telefono_contacto,
                observaciones
            };

            const resultado = await SolicitudServicioModelo.crearSolicitudServicio(datosSolicitud);

            res.status(201).json({
                success: true,
                message: 'Solicitud de servicio creada exitosamente',
                solicitud: {
                    id: resultado.insertId,
                    id_servicio,
                    id_usuario,
                    estado_solicitud: 'Pendiente'
                }
            });

        } catch (error) {
            console.error('Error en crearSolicitudServicio:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al crear la solicitud de servicio'
            });
        }
    }

    // Obtener todas las solicitudes
    static async obtenerSolicitudes(req, res) {
        try {
            const filtros = req.query;
            
            // Convertir parámetros de query a tipos apropiados
            if (filtros.limite) filtros.limite = parseInt(filtros.limite);

            const solicitudes = await SolicitudServicioModelo.obtenerTodasSolicitudes(filtros);

            res.json({
                success: true,
                solicitudes,
                total: solicitudes.length
            });

        } catch (error) {
            console.error('Error en obtenerSolicitudes:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al obtener las solicitudes'
            });
        }
    }

    // Obtener solicitudes de un usuario específico
    static async obtenerSolicitudesPorUsuario(req, res) {
        try {
            const { id_usuario } = req.params;
            const usuarioAutenticado = req.user?.id;

            // Si no se especifica usuario, usar el usuario autenticado
            const idUsuarioConsulta = id_usuario || usuarioAutenticado;

            if (!idUsuarioConsulta) {
                return res.status(401).json({
                    success: false,
                    error: 'Usuario no autenticado'
                });
            }

            // Verificar permisos (solo puede ver sus propias solicitudes o ser admin)
            if (id_usuario && usuarioAutenticado !== parseInt(id_usuario) && req.user?.rol !== 'Administrador') {
                return res.status(403).json({
                    success: false,
                    error: 'No tienes permisos para ver estas solicitudes'
                });
            }

            const solicitudes = await SolicitudServicioModelo.obtenerSolicitudesPorUsuario(idUsuarioConsulta);

            res.json({
                success: true,
                solicitudes,
                id_usuario: idUsuarioConsulta,
                total: solicitudes.length
            });

        } catch (error) {
            console.error('Error en obtenerSolicitudesPorUsuario:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al obtener las solicitudes del usuario'
            });
        }
    }

    // Obtener una solicitud por ID
    static async obtenerSolicitudPorId(req, res) {
        try {
            const { id } = req.params;

            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    error: 'ID de solicitud inválido'
                });
            }

            const solicitud = await SolicitudServicioModelo.obtenerSolicitudPorId(id);

            if (!solicitud) {
                return res.status(404).json({
                    success: false,
                    error: 'Solicitud no encontrada'
                });
            }

            // Verificar permisos (solo puede ver su propia solicitud o ser admin)
            const usuarioAutenticado = req.user?.id;
            if (solicitud.id_usuario !== usuarioAutenticado && req.user?.rol !== 'Administrador') {
                return res.status(403).json({
                    success: false,
                    error: 'No tienes permisos para ver esta solicitud'
                });
            }

            res.json({
                success: true,
                solicitud
            });

        } catch (error) {
            console.error('Error en obtenerSolicitudPorId:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al obtener la solicitud'
            });
        }
    }

    // Actualizar una solicitud
    static async actualizarSolicitud(req, res) {
        try {
            const { id } = req.params;
            const datosActualizacion = req.body;

            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    error: 'ID de solicitud inválido'
                });
            }

            // Verificar si la solicitud existe
            const solicitudExiste = await SolicitudServicioModelo.verificarSolicitudExiste(id);
            if (!solicitudExiste) {
                return res.status(404).json({
                    success: false,
                    error: 'Solicitud no encontrada'
                });
            }

            // Obtener la solicitud para verificar permisos
            const solicitud = await SolicitudServicioModelo.obtenerSolicitudPorId(id);
            const usuarioAutenticado = req.user?.id;

            // Verificar permisos (solo puede actualizar su propia solicitud o ser admin)
            if (solicitud.id_usuario !== usuarioAutenticado && req.user?.rol !== 'Administrador') {
                return res.status(403).json({
                    success: false,
                    error: 'No tienes permisos para actualizar esta solicitud'
                });
            }

            // Validar datos de actualización
            const errorValidacion = SolicitudServicioControlador.validarDatosActualizacion(datosActualizacion);
            if (errorValidacion) {
                return res.status(400).json({
                    success: false,
                    error: errorValidacion
                });
            }

            // Solo permitir ciertos campos según el rol
            const camposPermitidos = SolicitudServicioControlador.obtenerCamposPermitidos(req.user?.rol);
            const datosFiltrados = {};
            
            for (const [campo, valor] of Object.entries(datosActualizacion)) {
                if (camposPermitidos.includes(campo)) {
                    datosFiltrados[campo] = valor;
                }
            }

            if (Object.keys(datosFiltrados).length === 0) {
                return res.status(400).json({
                    success: false,
                    error: 'No hay campos válidos para actualizar'
                });
            }

            // Actualizar la solicitud
            const resultado = await SolicitudServicioModelo.actualizarSolicitud(id, datosFiltrados);

            if (resultado.affectedRows === 0) {
                return res.status(400).json({
                    success: false,
                    error: 'No se pudo actualizar la solicitud'
                });
            }

            // Obtener la solicitud actualizada
            const solicitudActualizada = await SolicitudServicioModelo.obtenerSolicitudPorId(id);

            res.json({
                success: true,
                message: 'Solicitud actualizada exitosamente',
                solicitud: solicitudActualizada
            });

        } catch (error) {
            console.error('Error en actualizarSolicitud:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al actualizar la solicitud'
            });
        }
    }

    // Actualizar estado de una solicitud (solo administradores)
    static async actualizarEstadoSolicitud(req, res) {
        try {
            const { id } = req.params;
            const { nuevo_estado, observaciones } = req.body;

            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    error: 'ID de solicitud inválido'
                });
            }

            // Verificar permisos de administrador
            if (req.user?.rol !== 'Administrador') {
                return res.status(403).json({
                    success: false,
                    error: 'Solo los administradores pueden cambiar el estado de las solicitudes'
                });
            }

            // Validar estado
            const estadosValidos = ['Pendiente', 'En Proceso', 'Completado', 'Cancelado', 'Rechazado'];
            if (!nuevo_estado || !estadosValidos.includes(nuevo_estado)) {
                return res.status(400).json({
                    success: false,
                    error: `Estado inválido. Debe ser uno de: ${estadosValidos.join(', ')}`
                });
            }

            // Verificar si la solicitud existe
            const solicitudExiste = await SolicitudServicioModelo.verificarSolicitudExiste(id);
            if (!solicitudExiste) {
                return res.status(404).json({
                    success: false,
                    error: 'Solicitud no encontrada'
                });
            }

            // Actualizar el estado
            const resultado = await SolicitudServicioModelo.actualizarEstadoSolicitud(id, nuevo_estado, observaciones);

            if (resultado.affectedRows === 0) {
                return res.status(400).json({
                    success: false,
                    error: 'No se pudo actualizar el estado de la solicitud'
                });
            }

            // Obtener la solicitud actualizada
            const solicitudActualizada = await SolicitudServicioModelo.obtenerSolicitudPorId(id);

            res.json({
                success: true,
                message: 'Estado de solicitud actualizado exitosamente',
                solicitud: solicitudActualizada
            });

        } catch (error) {
            console.error('Error en actualizarEstadoSolicitud:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al actualizar el estado de la solicitud'
            });
        }
    }

    // Eliminar una solicitud
    static async eliminarSolicitud(req, res) {
        try {
            const { id } = req.params;

            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    error: 'ID de solicitud inválido'
                });
            }

            // Verificar si la solicitud existe
            const solicitudExiste = await SolicitudServicioModelo.verificarSolicitudExiste(id);
            if (!solicitudExiste) {
                return res.status(404).json({
                    success: false,
                    error: 'Solicitud no encontrada'
                });
            }

            // Obtener la solicitud para verificar permisos
            const solicitud = await SolicitudServicioModelo.obtenerSolicitudPorId(id);
            const usuarioAutenticado = req.user?.id;

            // Verificar permisos (solo puede eliminar su propia solicitud o ser admin)
            if (solicitud.id_usuario !== usuarioAutenticado && req.user?.rol !== 'Administrador') {
                return res.status(403).json({
                    success: false,
                    error: 'No tienes permisos para eliminar esta solicitud'
                });
            }

            // Solo permitir eliminar solicitudes pendientes o canceladas
            if (!['Pendiente', 'Cancelado'].includes(solicitud.estado_solicitud)) {
                return res.status(400).json({
                    success: false,
                    error: 'Solo se pueden eliminar solicitudes pendientes o canceladas'
                });
            }

            // Eliminar la solicitud
            const resultado = await SolicitudServicioModelo.eliminarSolicitud(id);

            if (resultado.affectedRows === 0) {
                return res.status(400).json({
                    success: false,
                    error: 'No se pudo eliminar la solicitud'
                });
            }

            res.json({
                success: true,
                message: 'Solicitud eliminada exitosamente'
            });

        } catch (error) {
            console.error('Error en eliminarSolicitud:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al eliminar la solicitud'
            });
        }
    }

    // Obtener estadísticas de solicitudes
    static async obtenerEstadisticas(req, res) {
        try {
            const filtros = req.query;
            const estadisticas = await SolicitudServicioModelo.obtenerEstadisticasSolicitudes(filtros);

            res.json({
                success: true,
                estadisticas
            });

        } catch (error) {
            console.error('Error en obtenerEstadisticas:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al obtener las estadísticas'
            });
        }
    }

    // Obtener solicitudes por estado
    static async obtenerSolicitudesPorEstado(req, res) {
        try {
            const { estado } = req.params;
            const { limite = 10 } = req.query;

            const estadosValidos = ['Pendiente', 'En Proceso', 'Completado', 'Cancelado', 'Rechazado'];
            if (!estadosValidos.includes(estado)) {
                return res.status(400).json({
                    success: false,
                    error: `Estado inválido. Debe ser uno de: ${estadosValidos.join(', ')}`
                });
            }

            const solicitudes = await SolicitudServicioModelo.obtenerSolicitudesPorEstado(estado, parseInt(limite));

            res.json({
                success: true,
                solicitudes,
                estado,
                limite: parseInt(limite),
                total: solicitudes.length
            });

        } catch (error) {
            console.error('Error en obtenerSolicitudesPorEstado:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al obtener las solicitudes por estado'
            });
        }
    }

    // Obtener solicitudes recientes
    static async obtenerSolicitudesRecientes(req, res) {
        try {
            const { limite = 10 } = req.query;
            const solicitudes = await SolicitudServicioModelo.obtenerSolicitudesRecientes(parseInt(limite));

            res.json({
                success: true,
                solicitudes,
                limite: parseInt(limite),
                total: solicitudes.length
            });

        } catch (error) {
            console.error('Error en obtenerSolicitudesRecientes:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al obtener las solicitudes recientes'
            });
        }
    }

    // Métodos de validación
    static validarDatosSolicitud(datos) {
        const { id_servicio, fecha_programada, descripcion_solicitud, direccion_servicio, telefono_contacto } = datos;

        // Validar campos requeridos
        if (!id_servicio || isNaN(id_servicio)) {
            return 'ID de servicio inválido';
        }

        if (!descripcion_solicitud || descripcion_solicitud.trim().length === 0) {
            return 'La descripción de la solicitud es requerida';
        }

        if (descripcion_solicitud.trim().length > 500) {
            return 'La descripción de la solicitud no puede exceder 500 caracteres';
        }

        if (direccion_servicio && direccion_servicio.trim().length > 255) {
            return 'La dirección del servicio no puede exceder 255 caracteres';
        }

        if (telefono_contacto && telefono_contacto.trim().length > 15) {
            return 'El teléfono de contacto no puede exceder 15 caracteres';
        }

        if (datos.observaciones && datos.observaciones.trim().length > 500) {
            return 'Las observaciones no pueden exceder 500 caracteres';
        }

        // Validar fecha programada si se proporciona
        if (fecha_programada) {
            const fechaProgramada = new Date(fecha_programada);
            const fechaActual = new Date();
            
            if (isNaN(fechaProgramada.getTime())) {
                return 'Fecha programada inválida';
            }

            if (fechaProgramada < fechaActual) {
                return 'La fecha programada no puede ser anterior a la fecha actual';
            }
        }

        return null;
    }

    static validarDatosActualizacion(datos) {
        const camposValidos = [
            'fecha_programada',
            'descripcion_solicitud',
            'direccion_servicio',
            'telefono_contacto',
            'estado_solicitud',
            'observaciones'
        ];

        const camposEnviados = Object.keys(datos);

        // Verificar que solo se envíen campos válidos
        for (const campo of camposEnviados) {
            if (!camposValidos.includes(campo)) {
                return `Campo '${campo}' no es válido para actualización`;
            }
        }

        // Validar cada campo si está presente
        if (datos.descripcion_solicitud !== undefined) {
            if (datos.descripcion_solicitud.trim().length === 0) {
                return 'La descripción de la solicitud no puede estar vacía';
            }
            if (datos.descripcion_solicitud.trim().length > 500) {
                return 'La descripción de la solicitud no puede exceder 500 caracteres';
            }
        }

        if (datos.estado_solicitud !== undefined) {
            const estadosValidos = ['Pendiente', 'En Proceso', 'Completado', 'Cancelado', 'Rechazado'];
            if (!estadosValidos.includes(datos.estado_solicitud)) {
                return `Estado inválido. Debe ser uno de: ${estadosValidos.join(', ')}`;
            }
        }

        if (datos.direccion_servicio && datos.direccion_servicio.trim().length > 255) {
            return 'La dirección del servicio no puede exceder 255 caracteres';
        }

        if (datos.telefono_contacto && datos.telefono_contacto.trim().length > 15) {
            return 'El teléfono de contacto no puede exceder 15 caracteres';
        }

        if (datos.observaciones && datos.observaciones.trim().length > 500) {
            return 'Las observaciones no pueden exceder 500 caracteres';
        }

        // Validar fecha programada si se proporciona
        if (datos.fecha_programada !== undefined) {
            const fechaProgramada = new Date(datos.fecha_programada);
            const fechaActual = new Date();
            
            if (isNaN(fechaProgramada.getTime())) {
                return 'Fecha programada inválida';
            }

            if (fechaProgramada < fechaActual) {
                return 'La fecha programada no puede ser anterior a la fecha actual';
            }
        }

        return null;
    }

    static obtenerCamposPermitidos(rol) {
        if (rol === 'Administrador') {
            return [
                'fecha_programada',
                'descripcion_solicitud',
                'direccion_servicio',
                'telefono_contacto',
                'estado_solicitud',
                'observaciones'
            ];
        } else {
            return [
                'fecha_programada',
                'descripcion_solicitud',
                'direccion_servicio',
                'telefono_contacto'
            ];
        }
    }
}

module.exports = SolicitudServicioControlador;
