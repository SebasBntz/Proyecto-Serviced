const dbService = require('./bd/conexion');
const bcrypt = require('bcrypt');

class UsuarioModelo {
// Crear un nuevo usuario
  static async crearUsuarios(doc, name, tel, email, contras) {
    const query = 'INSERT INTO usuarios (documento, nombres, telefono, correo, contrasena, rol, estado, fecha_registro) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';

    try {
      // Generar el hash de la contraseña con bcrypt
      const salto = 10; // Nivel de seguridad de encriptación
      const contra = await bcrypt.hash(contras, salto);

      return await dbService.query(query, [doc, name, tel, email, contra, "Cliente", "Activo",new Date()]);
    } catch (err) {
      throw new Error(`Error al crear el usuario: ${err.message}`);
    }
  }

  // Buscar usuario por ID
  static async buscarPorId(id) {
    const query = 'SELECT * FROM perfil WHERE idPerfil = ?';
    try {
      const result = await dbService.query(query, [id]);
      return result.length ? result[0] : null;
    } catch (err) {
      throw new Error(`Error al buscar el usuario por ID: ${err.message}`);
    }
  }

  // Actualizar usuario en la tabla perfil
  static async actualizarUsuario(id, datos) {
    const query = 'UPDATE perfil SET nombres = ?, correo = ?, telefono = ? WHERE idPerfil = ?';
    try {
      await dbService.query(query, [datos.nombres, datos.correo, datos.telefono, id]);
      return true;
    } catch (err) {
      throw new Error(`Error al actualizar el usuario: ${err.message}`);
    }
  }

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
      const usuario = await this.buscaCorreo(email); // Se busca el correo
      if (!usuario) {
        return null; // Usuario no encontrado
      }

      // Comparar la contraseña encriptada
      const match = await bcrypt.compare(contra, usuario.contrasena); // Cambiado a "contrasena"
      if (!match) {
        return null; // Contraseña incorrecta
      }

      return usuario; // Credenciales correctas
    } catch (err) {
      throw new Error(`Error al validar credenciales: ${err.message}`);
    }
  }

  // Obtener perfil completo del usuario
  static async obtenerPerfil(id) {
    const query = 'SELECT * FROM perfil WHERE idPerfil = ?';
    try {
      const result = await dbService.query(query, [id]);
      return result.length ? result[0] : null;
    } catch (err) {
      throw new Error(`Error al obtener el perfil: ${err.message}`);
    }
  }

  // Actualizar preguntas de seguridad en la tabla perfil
  static async actualizarPreguntasSeguridad(id, datos) {
    const query = 'UPDATE perfil SET respuesta1 = ?, respuesta2 = ?, respuesta3 = ? WHERE idPerfil = ?';
    try {
      // Encriptar las respuestas con bcrypt usando salto de 5
      const salto = 5;
      
      // Extraer las respuestas de los datos (formato: "pregunta|respuesta")
      const respuesta1 = datos.respuesta1.split('|')[1];
      const respuesta2 = datos.respuesta2.split('|')[1];
      const respuesta3 = datos.respuesta3.split('|')[1];
      
      const respuesta1Encriptada = await bcrypt.hash(respuesta1, salto);
      const respuesta2Encriptada = await bcrypt.hash(respuesta2, salto);
      const respuesta3Encriptada = await bcrypt.hash(respuesta3, salto);
      
      // Guardar en formato: "pregunta|respuesta_encriptada"
      const pregunta1 = datos.respuesta1.split('|')[0];
      const pregunta2 = datos.respuesta2.split('|')[0];
      const pregunta3 = datos.respuesta3.split('|')[0];
      
      const dato1 = `${pregunta1}|${respuesta1Encriptada}`;
      const dato2 = `${pregunta2}|${respuesta2Encriptada}`;
      const dato3 = `${pregunta3}|${respuesta3Encriptada}`;
      
      await dbService.query(query, [dato1, dato2, dato3, id]);
      return true;
    } catch (err) {
      throw new Error(`Error al actualizar las preguntas de seguridad: ${err.message}`);
    }
  }

  // Validar respuestas de seguridad para recuperación de cuenta
  static async validarRespuestasSeguridad(id, respuestas) {
    const query = 'SELECT respuesta1, respuesta2, respuesta3 FROM perfil WHERE idPerfil = ?';
    try {
      const result = await dbService.query(query, [id]);
      if (result.length === 0) {
        return false;
      }

      const perfil = result[0];
      
      // Extraer las respuestas encriptadas del formato "pregunta|respuesta_encriptada"
      const respuestaEncriptada1 = perfil.respuesta1 ? perfil.respuesta1.split('|')[1] : '';
      const respuestaEncriptada2 = perfil.respuesta2 ? perfil.respuesta2.split('|')[1] : '';
      const respuestaEncriptada3 = perfil.respuesta3 ? perfil.respuesta3.split('|')[1] : '';
      
      // Comparar las respuestas proporcionadas con las encriptadas usando bcrypt
      const respuesta1Correcta = await bcrypt.compare(respuestas.respuesta1, respuestaEncriptada1);
      const respuesta2Correcta = await bcrypt.compare(respuestas.respuesta2, respuestaEncriptada2);
      const respuesta3Correcta = await bcrypt.compare(respuestas.respuesta3, respuestaEncriptada3);

      // Todas las respuestas deben ser correctas
      return respuesta1Correcta && respuesta2Correcta && respuesta3Correcta;
    } catch (err) {
      throw new Error(`Error al validar las respuestas de seguridad: ${err.message}`);
    }
  }

  // Validar una sola respuesta de seguridad (para recuperación de cuenta)
  static async validarUnaRespuestaSeguridad(id, indicePregunta, respuesta) {
    const query = 'SELECT respuesta1, respuesta2, respuesta3 FROM perfil WHERE idPerfil = ?';
    try {
      const result = await dbService.query(query, [id]);
      if (result.length === 0) {
        return false;
      }

      const perfil = result[0];
      
      // Obtener la respuesta encriptada según el índice del formato "pregunta|respuesta_encriptada"
      let respuestaEncriptada = '';
      if (indicePregunta === 1 && perfil.respuesta1) {
        respuestaEncriptada = perfil.respuesta1.split('|')[1];
      } else if (indicePregunta === 2 && perfil.respuesta2) {
        respuestaEncriptada = perfil.respuesta2.split('|')[1];
      } else if (indicePregunta === 3 && perfil.respuesta3) {
        respuestaEncriptada = perfil.respuesta3.split('|')[1];
      }
      
      // Comparar la respuesta proporcionada con la encriptada usando bcrypt
      return await bcrypt.compare(respuesta, respuestaEncriptada);
    } catch (err) {
      throw new Error(`Error al validar la respuesta de seguridad: ${err.message}`);
    }
  }

  // Actualizar contraseña del usuario
  static async actualizarContrasena(id, nuevaContrasena) {
    const query = 'UPDATE usuarios SET contrasena = ? WHERE id = ?';
    try {
      // Generar el hash de la nueva contraseña
      const salto = 10;
      const contrasenaEncriptada = await bcrypt.hash(nuevaContrasena, salto);
      
      await dbService.query(query, [contrasenaEncriptada, id]);
      return true;
    } catch (err) {
      throw new Error(`Error al actualizar la contraseña: ${err.message}`);
    }
  }

  // Cambiar el estado del usuario a Inactivo
  static async desactivarUsuario(id) {
    const query = 'UPDATE usuarios SET estado = ? WHERE id = ?';
    try {
      await dbService.query(query, ['Inactivo', id]);
      return true;
    } catch (err) {
      throw new Error(`Error al desactivar el usuario: ${err.message}`);
    }
  }

  // Actualizar dirección en la tabla perfil
  static async actualizarDireccion(id, direccion) {
    const query = 'UPDATE perfil SET direccion = ? WHERE idPerfil = ?';
    try {
      await dbService.query(query, [direccion, id]);
      return true;
    } catch (err) {
      throw new Error(`Error al actualizar la dirección: ${err.message}`);
    }
  }

  // Actualizar fecha de expedición en la tabla perfil
  static async actualizarFechaExpedicion(id, fechaexpedicion) {
    const query = 'UPDATE perfil SET fechaexpedicion = ? WHERE idPerfil = ?';
    try {
      await dbService.query(query, [fechaexpedicion, id]);
      return true;
    } catch (err) {
      throw new Error(`Error al actualizar la fecha de expedición: ${err.message}`);
    }
  }
}

module.exports = UsuarioModelo;