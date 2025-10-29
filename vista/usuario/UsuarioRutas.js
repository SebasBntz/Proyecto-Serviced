const express = require('express');
const Urutas = require('../../controlador/Usuario/UsuarioControlador');
const Lrutas = require('../../controlador/Usuario/LoginUsuarioContrlador');
const router = express.Router();

router.post('/usuarios', Urutas.crearUsuario);
router.post('/login', Lrutas.validarCredencial);

// Rutas para recuperación de cuenta
router.get('/usuarios/buscar-por-email', Urutas.buscarPorEmail);
router.post('/usuarios/validar-respuesta', Urutas.validarUnaRespuesta);
router.post('/usuarios/validar-respuestas', Urutas.validarRespuestas);
router.post('/usuarios/cambiar-contrasena', Urutas.cambiarContrasena);
router.post('/usuarios/desactivar', Urutas.desactivarCuenta);

module.exports = router; 