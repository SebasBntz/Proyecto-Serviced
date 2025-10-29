const express = require('express');
const router = express.Router();
const PerfilControlador = require('../../controlador/Usuario/PerfilControlador');

// Ruta para cerrar sesión
router.post('/cerrar-sesion', PerfilControlador.cerrarSesion);

// Ruta para obtener perfil
router.get('/obtener', PerfilControlador.obtenerPerfil);

// Ruta para actualizar perfil
router.put('/actualizar', PerfilControlador.actualizarPerfil);

// Ruta para actualizar dirección
router.put('/actualizar-direccion', PerfilControlador.actualizarDireccion);

// Ruta para actualizar fecha de expedición
router.put('/actualizar-fechaexpedicion', PerfilControlador.actualizarFechaExpedicion);

// Ruta para guardar preguntas de seguridad
router.post('/guardar-preguntas', PerfilControlador.guardarPreguntasSeguridad);

// Ruta para obtener preguntas de seguridad
router.get('/preguntas/:idPerfil', PerfilControlador.obtenerPreguntasSeguridad);

module.exports = router; 