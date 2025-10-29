const LoginModelo = require('../../modelo/LoginUsuarioModelo');
const bcrypt = require('bcrypt');
const dbService = require('../../modelo/bd/conexion');
const UsuarioModelo = require('../../modelo/UsuarioModelo');

class loginControlador {
  // Validar correo y contraseña
  static async validarCredencial(req, res) {
    const { t1: email, t2: contra } = req.body; // Renombramos t1 y t2 para mayor claridad

    if (!email || !contra) {
      return res.status(400).json({ error: 'Correo y contraseña son obligatorios' });
    }

    try {
      const tok = await LoginModelo.buscartoken(email);
      if (tok) {
        return res.status(401).json({ error: 'Ya existe una sesión activa con este token.' });
      }

      const usuario = await LoginModelo.buscaCorreo(email);
      if (!usuario) {
        return res.status(401).json({ error: 'Usuario no encontrado' });
      }
      //verifica si el usuario esta activo
      if (usuario.estado !== 'Activo') {
        return res.status(403).json({ error: 'Usuario bloqueado. Consulte con el administrador.' });
      }

      const coincide = await bcrypt.compare(contra, usuario.contrasena);
      if (coincide) {
        await LoginModelo.resetearIntentosFallidos(email);

        const llave = LoginModelo.generarLlaveSegura();

        await LoginModelo.guardarToken({
          idUsuario: usuario.idUsuario,
          nombres: usuario.nombres,
          rol: usuario.rol,
          correo: usuario.email,
          llave
        });

        // Eliminar contraseña del objeto usuario
        const { contrasena, ...usuarioSinContrasena } = usuario;

        // Obtener perfil para verificar preguntas y fecha de expedición
        const perfil = await UsuarioModelo.buscarPorId(usuario.idUsuario || usuario.id);
        let recordatorio = null;
        if (perfil) {
          const preguntasIncompletas = !perfil.respuesta1 && !perfil.respuesta2 && !perfil.respuesta3;
          const fechaExpedicionIncompleta = !perfil.fechaexpedicion;
          if (preguntasIncompletas && fechaExpedicionIncompleta) {
            recordatorio = 'No has completado tus preguntas de seguridad ni la fecha de expedición. Por favor complétalos para mayor seguridad.';
          } else if (preguntasIncompletas) {
            recordatorio = 'No has completado tus preguntas de seguridad. Por favor complétalas para mayor seguridad.';
          } else if (fechaExpedicionIncompleta) {
            recordatorio = 'No has ingresado tu fecha de expedición. Por favor complétala para mayor seguridad.';
          }
        }

        return res.json({
          mensaje: `Bienvenido ${usuario.rol} ${usuario.nombres}`,
          usuario: usuarioSinContrasena,
          token: llave,
          recordatorio
        });
      } else {
        await LoginModelo.incrementarIntentoFallido(email);

        // Consultar si ya está bloqueado para enviar el mensaje adecuado
        const actualizado = await LoginModelo.buscaCorreo(email);
        if (actualizado.estado === 'Bloqueado') {
          return res.status(403).json({ error: 'Cuenta bloqueada por múltiples intentos fallidos.' });
        }
        const intentos = await LoginModelo.intentos(email);
        return res.status(401).json({
          error: 'Credenciales incorectas, Intentos:  ' + intentos + ' De 3 posibles al sobrepasar será bloqueada la cuenta'
        });
      }
    } catch (err) {
      res.status(500).json({ error: `Error interno del servidor: ${err.message}` });
    }
  }

  // Método para cerrar sesión
  static async cerrarSesion(req, res) {
    try {
      console.log('=== INICIO CERRAR SESIÓN ===');
      console.log('Headers completos:', req.headers);
      
      const token = req.headers.authorization?.split(' ')[1];
      console.log('Token extraído:', token ? token.substring(0, 20) + '...' : 'NO HAY TOKEN');
      
      if (!token) {
        console.log('ERROR: No se proporcionó token');
        return res.status(401).json({ error: 'No se proporcionó token' });
      }

      console.log('Llamando a eliminarTokenPorLlave con token:', token.substring(0, 20) + '...');
      
      // Eliminar el token usando el método del modelo
      const result = await LoginModelo.eliminarTokenPorLlave(token);
      
      console.log('Resultado de eliminarTokenPorLlave:', result);
      console.log('Filas afectadas:', result.affectedRows);
      
      if (result.affectedRows === 0) {
        console.log('ERROR: Token no encontrado en la base de datos');
        return res.status(404).json({ error: 'Token no encontrado' });
      }

      console.log('Token eliminado exitosamente. Filas afectadas:', result.affectedRows);
      console.log('=== FIN CERRAR SESIÓN ===');
      
      res.status(200).json({ 
        success: true,
        mensaje: 'Sesión cerrada exitosamente' 
      });
    } catch (err) {
      console.error('Error al cerrar sesión:', err);
      console.log('=== ERROR EN CERRAR SESIÓN ===');
      res.status(500).json({ 
        success: false,
        error: `Error al cerrar sesión: ${err.message}` 
      });
    }
  }
}

module.exports = loginControlador;