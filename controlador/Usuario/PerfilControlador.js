// controlador/Usuario/PerfilControlador.js

// Este controlador maneja las operaciones relacionadas con el perfil del usuario:
// - Cerrar sesión
// - Obtener datos del perfil
// - Actualizar datos del perfil
// - Guardar preguntas de seguridad
// - Obtener preguntas de seguridad

const UsuarioModelo = require('../../modelo/UsuarioModelo');
const TokenModelo = require('../../modelo/LoginUsuarioModelo');

const PerfilControlador = {
    // Cerrar sesión: responde con un mensaje de éxito.
    cerrarSesion: async (req, res) => {
        try {
            const { correo } = req.body;
            console.log('Cerrar sesión para el correo:', correo);
            await TokenModelo.eliminarToken(correo); // Elimina el token de la base de datos    
            res.status(200).json({
                success: true,
                message: 'Sesión cerrada exitosamente'

            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al cerrar sesión'
            });
        }
    },

    // Obtener perfil: obtiene los datos del usuario desde la base de datos
    obtenerPerfil: async (req, res) => {
        try {
            const { idPerfil } = req.query;
            const usuario = await UsuarioModelo.buscarPorId(idPerfil);
            
            if (!usuario) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }

            res.status(200).json({
                success: true,
                data: {
                    idPerfil: usuario.idPerfil,
                    nombre: usuario.nombres,
                    email: usuario.correo,
                    telefono: usuario.telefono,
                    direccion: usuario.direccion || '',
                    fechaexpedicion: usuario.fechaexpedicion || ''
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener perfil'
            });
        }
    },

    // Actualizar perfil: actualiza los datos en la base de datos
    actualizarPerfil: async (req, res) => {
        try {
            const { idPerfil, nombre, email, telefono } = req.body;
            
            // Validar que el usuario exista
            const usuarioExistente = await UsuarioModelo.buscarPorId(idPerfil);
            if (!usuarioExistente) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }

            // Actualizar los datos en la base de datos
            await UsuarioModelo.actualizarUsuario(idPerfil, {
                nombres: nombre,
                correo: email,
                telefono: telefono
            });

            res.status(200).json({
                success: true,
                message: 'Perfil actualizado exitosamente',
                data: {
                    idPerfil,
                    nombre,
                    email,
                    telefono
                }
            });
        } catch (error) {
            console.error('Error al actualizar perfil:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar perfil'
            });
        }
    },

    // Guardar preguntas de seguridad: guarda las preguntas y respuestas en la base de datos
    guardarPreguntasSeguridad: async (req, res) => {
        try {
            const { idPerfil, pregunta1, respuesta1, pregunta2, respuesta2, pregunta3, respuesta3 } = req.body;
            
            // Validar que el usuario exista
            const usuarioExistente = await UsuarioModelo.buscarPorId(idPerfil);
            if (!usuarioExistente) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }

            // Guardar las preguntas de seguridad en la base de datos
            // Formato: "pregunta|respuesta_encriptada"
            await UsuarioModelo.actualizarPreguntasSeguridad(idPerfil, {
                respuesta1: `${pregunta1}|${respuesta1}`,
                respuesta2: `${pregunta2}|${respuesta2}`,
                respuesta3: `${pregunta3}|${respuesta3}`
            });

            res.status(200).json({
                success: true,
                message: 'Preguntas de seguridad guardadas exitosamente'
            });
        } catch (error) {
            console.error('Error al guardar preguntas de seguridad:', error);
            res.status(500).json({
                success: false,
                message: 'Error al guardar preguntas de seguridad'
            });
        }
    },

    // Obtener preguntas de seguridad: obtiene las preguntas guardadas del usuario
    obtenerPreguntasSeguridad: async (req, res) => {
        try {
            const { idPerfil } = req.params;
            
            // Validar que el usuario exista
            const usuarioExistente = await UsuarioModelo.buscarPorId(idPerfil);
            if (!usuarioExistente) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }

            // Obtener las preguntas de seguridad desde la base de datos
            const perfil = await UsuarioModelo.obtenerPerfil(idPerfil);
            
            if (!perfil) {
                return res.status(404).json({
                    success: false,
                    message: 'Perfil no encontrado'
                });
            }

            // Separar preguntas y respuestas
            const preguntas = {
                respuesta1: perfil.respuesta1 || '',
                respuesta2: perfil.respuesta2 || '',
                respuesta3: perfil.respuesta3 || ''
            };

            res.status(200).json({
                success: true,
                data: preguntas
            });
        } catch (error) {
            console.error('Error al obtener preguntas de seguridad:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener preguntas de seguridad'
            });
        }
    },

    // Endpoint para actualizar dirección
    actualizarDireccion: async (req, res) => {
        try {
            const { idPerfil, direccion } = req.body;
            // Validar que el usuario exista
            const usuarioExistente = await UsuarioModelo.buscarPorId(idPerfil);
            if (!usuarioExistente) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }
            await UsuarioModelo.actualizarDireccion(idPerfil, direccion);
            res.status(200).json({
                success: true,
                message: 'Dirección actualizada exitosamente',
                direccion
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al actualizar dirección'
            });
        }
    },

    // Endpoint para actualizar fecha de expedición
    actualizarFechaExpedicion: async (req, res) => {
        try {
            const { idPerfil, fechaexpedicion } = req.body;
            // Validar que el usuario exista
            const usuarioExistente = await UsuarioModelo.buscarPorId(idPerfil);
            if (!usuarioExistente) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }
            await UsuarioModelo.actualizarFechaExpedicion(idPerfil, fechaexpedicion);
            res.status(200).json({
                success: true,
                message: 'Fecha de expedición actualizada exitosamente',
                fechaexpedicion
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al actualizar fecha de expedición'
            });
        }
    }
};

module.exports = PerfilControlador; 