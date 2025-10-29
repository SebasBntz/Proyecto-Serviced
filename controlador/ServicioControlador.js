const ServicioModelo = require('../modelo/ServicioModelo');

class ServicioControlador {
    // Crear un nuevo servicio
    static async crearServicio(req, res) {
        try {
            const { nombre_servicio, descripcion, precio, categoria } = req.body;

            // Validaciones
            const errorValidacion = ServicioControlador.validarDatosServicio(req.body);
            if (errorValidacion) {
                return res.status(400).json({
                    success: false,
                    error: errorValidacion
                });
            }

            // Verificar si el nombre del servicio ya existe
            const nombreExiste = await ServicioModelo.verificarNombreServicioExiste(nombre_servicio);
            if (nombreExiste) {
                return res.status(400).json({
                    success: false,
                    error: 'Ya existe un servicio con ese nombre'
                });
            }

            // Crear el servicio
            const resultado = await ServicioModelo.crearServicio(
                nombre_servicio,
                descripcion,
                precio,
                categoria
            );

            res.status(201).json({
                success: true,
                message: 'Servicio creado exitosamente',
                servicio: {
                    id: resultado.insertId,
                    nombre_servicio,
                    descripcion,
                    precio,
                    categoria
                }
            });

        } catch (error) {
            console.error('Error en crearServicio:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al crear el servicio'
            });
        }
    }

    // Obtener todos los servicios
    static async obtenerServicios(req, res) {
        try {
            const filtros = req.query;
            
            // Convertir parámetros de query a tipos apropiados
            if (filtros.precio_min) filtros.precio_min = parseFloat(filtros.precio_min);
            if (filtros.precio_max) filtros.precio_max = parseFloat(filtros.precio_max);
            if (filtros.limite) filtros.limite = parseInt(filtros.limite);

            const servicios = await ServicioModelo.obtenerTodosServicios(filtros);

            res.json({
                success: true,
                servicios,
                total: servicios.length
            });

        } catch (error) {
            console.error('Error en obtenerServicios:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al obtener los servicios'
            });
        }
    }

    // Obtener servicios activos
    static async obtenerServiciosActivos(req, res) {
        try {
            const servicios = await ServicioModelo.obtenerServiciosActivos();

            res.json({
                success: true,
                servicios,
                total: servicios.length
            });

        } catch (error) {
            console.error('Error en obtenerServiciosActivos:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al obtener los servicios activos'
            });
        }
    }

    // Obtener un servicio por ID
    static async obtenerServicioPorId(req, res) {
        try {
            const { id } = req.params;

            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    error: 'ID de servicio inválido'
                });
            }

            const servicio = await ServicioModelo.obtenerServicioPorId(id);

            if (!servicio) {
                return res.status(404).json({
                    success: false,
                    error: 'Servicio no encontrado'
                });
            }

            res.json({
                success: true,
                servicio
            });

        } catch (error) {
            console.error('Error en obtenerServicioPorId:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al obtener el servicio'
            });
        }
    }

    // Obtener servicios por categoría
    static async obtenerServiciosPorCategoria(req, res) {
        try {
            const { categoria } = req.params;

            if (!categoria) {
                return res.status(400).json({
                    success: false,
                    error: 'Categoría es requerida'
                });
            }

            const servicios = await ServicioModelo.obtenerServiciosPorCategoria(categoria);

            res.json({
                success: true,
                servicios,
                categoria,
                total: servicios.length
            });

        } catch (error) {
            console.error('Error en obtenerServiciosPorCategoria:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al obtener los servicios por categoría'
            });
        }
    }

    // Buscar servicios por nombre
    static async buscarServicios(req, res) {
        try {
            const { nombre } = req.query;

            if (!nombre || nombre.trim().length < 2) {
                return res.status(400).json({
                    success: false,
                    error: 'El término de búsqueda debe tener al menos 2 caracteres'
                });
            }

            const servicios = await ServicioModelo.buscarServicios(nombre);

            res.json({
                success: true,
                servicios,
                termino_busqueda: nombre,
                total: servicios.length
            });

        } catch (error) {
            console.error('Error en buscarServicios:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al buscar servicios'
            });
        }
    }

    // Actualizar un servicio
    static async actualizarServicio(req, res) {
        try {
            const { id } = req.params;
            const datosActualizacion = req.body;

            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    error: 'ID de servicio inválido'
                });
            }

            // Verificar si el servicio existe
            const servicioExiste = await ServicioModelo.verificarServicioExiste(id);
            if (!servicioExiste) {
                return res.status(404).json({
                    success: false,
                    error: 'Servicio no encontrado'
                });
            }

            // Validar datos de actualización
            const errorValidacion = ServicioControlador.validarDatosActualizacion(datosActualizacion);
            if (errorValidacion) {
                return res.status(400).json({
                    success: false,
                    error: errorValidacion
                });
            }

            // Verificar nombre único si se está actualizando
            if (datosActualizacion.nombre_servicio) {
                const nombreExiste = await ServicioModelo.verificarNombreServicioExiste(
                    datosActualizacion.nombre_servicio,
                    id
                );
                if (nombreExiste) {
                    return res.status(400).json({
                        success: false,
                        error: 'Ya existe un servicio con ese nombre'
                    });
                }
            }

            // Actualizar el servicio
            const resultado = await ServicioModelo.actualizarServicio(id, datosActualizacion);

            if (resultado.affectedRows === 0) {
                return res.status(400).json({
                    success: false,
                    error: 'No se pudo actualizar el servicio'
                });
            }

            // Obtener el servicio actualizado
            const servicioActualizado = await ServicioModelo.obtenerServicioPorId(id);

            res.json({
                success: true,
                message: 'Servicio actualizado exitosamente',
                servicio: servicioActualizado
            });

        } catch (error) {
            console.error('Error en actualizarServicio:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al actualizar el servicio'
            });
        }
    }

    // Eliminar un servicio (eliminación lógica)
    static async eliminarServicio(req, res) {
        try {
            const { id } = req.params;

            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    error: 'ID de servicio inválido'
                });
            }

            // Verificar si el servicio existe
            const servicioExiste = await ServicioModelo.verificarServicioExiste(id);
            if (!servicioExiste) {
                return res.status(404).json({
                    success: false,
                    error: 'Servicio no encontrado'
                });
            }

            // Eliminar el servicio (lógica)
            const resultado = await ServicioModelo.eliminarServicio(id);

            if (resultado.affectedRows === 0) {
                return res.status(400).json({
                    success: false,
                    error: 'No se pudo eliminar el servicio'
                });
            }

            res.json({
                success: true,
                message: 'Servicio eliminado exitosamente'
            });

        } catch (error) {
            console.error('Error en eliminarServicio:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al eliminar el servicio'
            });
        }
    }

    // Obtener categorías disponibles
    static async obtenerCategorias(req, res) {
        try {
            const categorias = await ServicioModelo.obtenerCategorias();

            res.json({
                success: true,
                categorias,
                total: categorias.length
            });

        } catch (error) {
            console.error('Error en obtenerCategorias:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al obtener las categorías'
            });
        }
    }

    // Obtener estadísticas de servicios
    static async obtenerEstadisticas(req, res) {
        try {
            const estadisticas = await ServicioModelo.obtenerEstadisticas();
            const serviciosPopulares = await ServicioModelo.obtenerServiciosPopulares(5);

            res.json({
                success: true,
                estadisticas,
                servicios_populares: serviciosPopulares
            });

        } catch (error) {
            console.error('Error en obtenerEstadisticas:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al obtener las estadísticas'
            });
        }
    }

    // Obtener servicios populares
    static async obtenerServiciosPopulares(req, res) {
        try {
            const { limite = 10 } = req.query;
            const servicios = await ServicioModelo.obtenerServiciosPopulares(parseInt(limite));

            res.json({
                success: true,
                servicios,
                limite: parseInt(limite),
                total: servicios.length
            });

        } catch (error) {
            console.error('Error en obtenerServiciosPopulares:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor al obtener los servicios populares'
            });
        }
    }

    // Métodos de validación
    static validarDatosServicio(datos) {
        const { nombre_servicio, precio, categoria } = datos;

        // Validar campos requeridos
        if (!nombre_servicio || nombre_servicio.trim().length === 0) {
            return 'El nombre del servicio es requerido';
        }

        if (nombre_servicio.trim().length < 3) {
            return 'El nombre del servicio debe tener al menos 3 caracteres';
        }

        if (nombre_servicio.trim().length > 100) {
            return 'El nombre del servicio no puede exceder 100 caracteres';
        }

        if (!precio || isNaN(precio) || precio <= 0) {
            return 'El precio debe ser un número mayor a 0';
        }

        if (precio > 999999999.99) {
            return 'El precio no puede exceder $999,999,999.99';
        }

        if (categoria && categoria.trim().length > 50) {
            return 'La categoría no puede exceder 50 caracteres';
        }

        if (datos.descripcion && datos.descripcion.trim().length > 1000) {
            return 'La descripción no puede exceder 1000 caracteres';
        }

        return null;
    }

    static validarDatosActualizacion(datos) {
        const camposValidos = ['nombre_servicio', 'descripcion', 'precio', 'categoria', 'estado'];
        const camposEnviados = Object.keys(datos);

        // Verificar que solo se envíen campos válidos
        for (const campo of camposEnviados) {
            if (!camposValidos.includes(campo)) {
                return `Campo '${campo}' no es válido para actualización`;
            }
        }

        // Validar cada campo si está presente
        if (datos.nombre_servicio !== undefined) {
            if (datos.nombre_servicio.trim().length === 0) {
                return 'El nombre del servicio no puede estar vacío';
            }
            if (datos.nombre_servicio.trim().length < 3) {
                return 'El nombre del servicio debe tener al menos 3 caracteres';
            }
            if (datos.nombre_servicio.trim().length > 100) {
                return 'El nombre del servicio no puede exceder 100 caracteres';
            }
        }

        if (datos.precio !== undefined) {
            if (isNaN(datos.precio) || datos.precio <= 0) {
                return 'El precio debe ser un número mayor a 0';
            }
            if (datos.precio > 999999999.99) {
                return 'El precio no puede exceder $999,999,999.99';
            }
        }

        if (datos.estado !== undefined) {
            const estadosValidos = ['Activo', 'Inactivo', 'Suspendido'];
            if (!estadosValidos.includes(datos.estado)) {
                return `Estado inválido. Debe ser uno de: ${estadosValidos.join(', ')}`;
            }
        }

        if (datos.categoria && datos.categoria.trim().length > 50) {
            return 'La categoría no puede exceder 50 caracteres';
        }

        if (datos.descripcion && datos.descripcion.trim().length > 1000) {
            return 'La descripción no puede exceder 1000 caracteres';
        }

        return null;
    }
}

module.exports = ServicioControlador;
