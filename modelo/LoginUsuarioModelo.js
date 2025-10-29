const dbService = require('./bd/conexion');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

class loginModelo {
  // Buscar usuario por correo
  static async buscaCorreo(email) {
    const query = 'SELECT * FROM usuarios WHERE correo = ?';
    try {
      const result = await dbService.query(query, [email]);
      return result.length ? result[0] : null;
    } catch (err) {
      throw new Error(`Error al buscar el usuario por correo: ${err.message}`);
    }
  }

  // Validar correo y contraseña
  static async validarCredenciales(email, contra) {
    if (!email || !contra) {
      throw new Error('Correo y contraseña son obligatorios');
    }

    try {
      const usuario = await this.buscaCorreo(email);
      if (!usuario) {
        return null;
      }
      const match = await bcrypt.compare(contra, usuario.contrasena);
      if (!match) {
        return null;
      }
      return usuario;
    } catch (err) {
      throw new Error(`Error al validar credenciales: ${err.message}`);
    }
  }

  // Generar una llave segura para el token
  static generarLlaveSegura() {
    return crypto.randomBytes(32).toString('hex');
  }

  // Guardar token de sesión
  static async guardarToken({ idUsuario, nombres, rol, correo, llave }) {
    const query = 'INSERT INTO token (idToken, usuario, rol, correo, llave) VALUES (?, ?, ?, ?, ?)';
    try {
      await dbService.query(query, [idUsuario, nombres, rol, correo, llave]);
    } catch (err) {
      throw new Error(`Error al guardar el token: ${err.message}`);
    }
  }

  // Incrementar intentos fallidos y bloquear si llega a 3
  static async incrementarIntentoFallido(email) {
    const query = `
      UPDATE usuarios 
      SET intentos_fallidos = intentos_fallidos + 1 
      WHERE correo = ?
    `;
    await dbService.query(query, [email]);

    // Obtener intentos actualizados
    const result = await dbService.query('SELECT intentos_fallidos FROM usuarios WHERE correo = ?', [email]);
    const intentos = result[0]?.intentos_fallidos || 0;

    // Si llegó a 3 intentos fallidos, bloquear usuario
    if (intentos >= 3) {
      await dbService.query('UPDATE usuarios SET estado = "Bloqueado" WHERE correo = ?', [email]);
    }
  }

  // Resetear intentos fallidos a cero
  static async resetearIntentosFallidos(email) {
    const query = 'UPDATE usuarios SET intentos_fallidos = 0 WHERE correo = ?';
    await dbService.query(query, [email]);
  }

  // Consultar cantidad de intentos fallidos
  static async intentos(email) {
    const result = await dbService.query('SELECT intentos_fallidos FROM usuarios WHERE correo = ?', [email]);
    return result[0]?.intentos_fallidos || 0;
  }

  // Verificar si ya tiene sesión activa
  static async buscartoken(email) {
    const query = 'SELECT idToken, correo, llave FROM token WHERE correo = ?';
    try {
      const result = await dbService.query(query, [email]);
      return result.length ? result[0] : null;
    } catch (err) {
      throw new Error(`No existe token: ${err.message}`);
    }
  }

  static async eliminarToken(correo) {
    try {
      const query = 'DELETE FROM token WHERE correo = ?';
      const result = await dbService.query(query, [correo]);
      console.log('Resultado de eliminar token:', result);
      return result;
    } catch (err) {
      console.error('Error al eliminar token:', err);
      throw new Error(`Error al eliminar el token: ${err.message}`);
    }
  }

  // Eliminar token por llave (token)
  static async eliminarTokenPorLlave(llave) {
    try {
      console.log('=== INICIO ELIMINAR TOKEN POR LLAVE ===');
      console.log('Llave recibida:', llave ? llave.substring(0, 20) + '...' : 'NO HAY LLAVE');
      
      // Primero vamos a verificar si el token existe
      const querySelect = 'SELECT * FROM token WHERE llave = ?';
      const tokenExistente = await dbService.query(querySelect, [llave]);
      console.log('Token encontrado en BD:', tokenExistente.length > 0 ? 'SÍ' : 'NO');
      if (tokenExistente.length > 0) {
        console.log('Datos del token:', tokenExistente[0]);
      }
      
      const query = 'DELETE FROM token WHERE llave = ?';
      console.log('Ejecutando query DELETE:', query);
      console.log('Parámetros:', [llave ? llave.substring(0, 20) + '...' : 'NO HAY LLAVE']);
      
      const result = await dbService.query(query, [llave]);
      console.log('Resultado de la consulta DELETE:', result);
      console.log('=== FIN ELIMINAR TOKEN POR LLAVE ===');
      
      return result;
    } catch (err) {
      console.error('Error al eliminar token por llave:', err);
      console.log('=== ERROR EN ELIMINAR TOKEN POR LLAVE ===');
      throw new Error(`Error al eliminar el token por llave: ${err.message}`);
    }
  }
}

module.exports = loginModelo;