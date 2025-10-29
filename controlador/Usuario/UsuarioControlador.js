const modelo = require('../../modelo/UsuarioModelo');
const enviarCorreo = require('../../controlador/Usuario/EnviarCorreo');
const Plantillas = require('../../controlador/Usuario/PlantillasCorreo');

class UsuarioControlador {
static async crearUsuario(req, res) {
    const { t1: doc, t2: name, t3: tel, t4:email, t5: contra } = req.body;

     // ------------👁️‍🗨️ validaciones👁️‍🗨️----------------
        // Validar campos vacíos❓❓❓❓❓----------------
        const errorCampos = UsuarioControlador.verCampos(doc, name, tel, email, contra);
        if (errorCampos) {
            return res.status(400).json({ error: errorCampos });
        }

      // Validar documento❓❓❓❓❓❓-------------------
        const verDoc = UsuarioControlador.verDoc(doc);
        if (verDoc) {
            return res.status(400).json({ error: verDoc });
        }
     // Validar nombres completos ❓❓❓❓❓❓❓------------
        const verNom = UsuarioControlador.verNom(name);
        if (verNom) {
            return res.status(400).json({ error: verNom});
        }
         // Validar teléfono❓❓❓❓❓❓❓-----------------------
        const verTel = UsuarioControlador.verTel(tel);
        if (verTel) {
            return res.status(400).json({ error: verTel });
        }
        // Validar correo❓❓❓❓❓❓❓--------------------------
        const verCor = UsuarioControlador.verCor(email);
        if (verCor) {
            return res.status(400).json({ error: verCor });
        }
         // Validar contraseña❓❓❓❓❓❓-----------------------
        const verCon = UsuarioControlador.verCon(contra);
        if (verCon) {
            return res.status(400).json({ error: verCon });
        }
        
    try {

        const result = await modelo.crearUsuarios(doc, name, tel, email, contra);
        //enviar correo de bienvenida
       try {
        const tpl = Plantillas.bienvenida({ nombre: name, ctaHref: '#' });
        await enviarCorreo({ to: email, subject: tpl.subject, text: tpl.text, html: tpl.html });
      
      res.status(201).json({ mensaje: 'Usuario creado y correo enviado', id: result.insertId });
         } catch (correoError) {
            res.status(201).json({ mensaje: `Usuario creado, pero error al enviar el coreo`});
         }
    
    } catch (err) {
      res.status(500).json({ error: 'Hubo un error al crear el usuario' });
    }
    
  }//cerrar crearUsuario

  // Buscar usuario por email para recuperación de cuenta
  static async buscarPorEmail(req, res) {
    try {
      const { email } = req.query;
      
      if (!email) {
        return res.status(400).json({ 
          success: false, 
          message: 'Email es requerido' 
        });
      }

      const usuario = await modelo.buscaCorreo(email);
      
      if (!usuario) {
        return res.status(404).json({ 
          success: false, 
          message: 'Usuario no encontrado' 
        });
      }

      // Enviar correo de confirmación de solicitud de recuperación
      try {
        const tpl = Plantillas.recuperacion({ nombre: usuario.nombres });
        await enviarCorreo({ to: email, subject: tpl.subject, text: tpl.text, html: tpl.html });
      } catch (correoError) {
        console.error('Error al enviar correo de confirmación:', correoError);
      }

      res.status(200).json({
        success: true,
        usuario: {
          id: usuario.id,
          nombres: usuario.nombres,
          correo: usuario.correo
        }
      });
    } catch (error) {
      console.error('Error al buscar usuario por email:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error al buscar usuario' 
      });
    }
  }

  // Validar respuestas de seguridad
  static async validarRespuestas(req, res) {
    try {
      const { email, respuestas } = req.body;
      
      if (!email || !respuestas) {
        return res.status(400).json({ 
          success: false, 
          message: 'Email y respuestas son requeridos' 
        });
      }

      // Buscar usuario por email
      const usuario = await modelo.buscaCorreo(email);
      if (!usuario) {
        return res.status(404).json({ 
          success: false, 
          message: 'Usuario no encontrado' 
        });
      }

      // Obtener perfil del usuario
      const perfil = await modelo.obtenerPerfil(usuario.id);
      if (!perfil) {
        return res.status(404).json({ 
          success: false, 
          message: 'Perfil no encontrado' 
        });
      }

      // Validar respuestas
      const respuestasValidas = await modelo.validarRespuestasSeguridad(usuario.id, respuestas);
      
      if (respuestasValidas) {
        res.status(200).json({
          success: true,
          message: 'Respuestas correctas'
        });
      } else {
        res.status(401).json({
          success: false,
          message: 'Respuestas incorrectas'
        });
      }
    } catch (error) {
      console.error('Error al validar respuestas:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error al validar respuestas' 
      });
    }
  }

  // Validar una sola respuesta de seguridad (para recuperación de cuenta)
  static async validarUnaRespuesta(req, res) {
    try {
      const { email, indicePregunta, respuesta, fechaexpedicion } = req.body;
      
      if (!email || !indicePregunta || !respuesta || !fechaexpedicion) {
        return res.status(400).json({ 
          success: false, 
          message: 'Email, índice de pregunta, respuesta y fecha de expedición son requeridos' 
        });
      }

      // Buscar usuario por email
      const usuario = await modelo.buscaCorreo(email);
      if (!usuario) {
        return res.status(404).json({ 
          success: false, 
          message: 'Usuario no encontrado' 
        });
      }

      // Verificar si el usuario está bloqueado
      if (usuario.estado === 'Bloqueado') {
        return res.status(403).json({ 
          success: false, 
          message: 'Cuenta bloqueada. Contacta al administrador.' 
        });
      }

      // Obtener perfil para validar fecha de expedición
      const perfil = await modelo.obtenerPerfil(usuario.id);
      if (!perfil) {
        return res.status(404).json({ 
          success: false, 
          message: 'Perfil no encontrado' 
        });
      }

      // Validar la respuesta
      const respuestaValida = await modelo.validarUnaRespuestaSeguridad(usuario.id, indicePregunta, respuesta);
      // Validar la fecha de expedición
      const fechaValida = perfil.fechaexpedicion && perfil.fechaexpedicion === fechaexpedicion;
      
      if (respuestaValida && fechaValida) {
        res.status(200).json({
          success: true,
          message: 'Respuesta y fecha de expedición correctas'
        });
      } else {
        res.status(401).json({
          success: false,
          message: 'Respuesta o fecha de expedición incorrecta'
        });
      }
    } catch (error) {
      console.error('Error al validar respuesta:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error al validar respuesta' 
      });
    }
  }

  // Cambiar contraseña
  static async cambiarContrasena(req, res) {
    try {
      const { email, nuevaContrasena } = req.body;
      
      if (!email || !nuevaContrasena) {
        return res.status(400).json({ 
          success: false, 
          message: 'Email y nueva contraseña son requeridos' 
        });
      }

      // Validar formato de contraseña
      const verCon = UsuarioControlador.verCon(nuevaContrasena);
      if (verCon) {
        return res.status(400).json({ 
          success: false, 
          message: verCon 
        });
      }

      // Buscar usuario por email
      const usuario = await modelo.buscaCorreo(email);
      if (!usuario) {
        return res.status(404).json({ 
          success: false, 
          message: 'Usuario no encontrado' 
        });
      }

      // Actualizar contraseña
      await modelo.actualizarContrasena(usuario.id, nuevaContrasena);

      // Enviar correo de notificación de cambio de contraseña
      try {
        const tpl = Plantillas.contrasenaActualizada({ nombre: usuario.nombres });
        await enviarCorreo({ to: email, subject: tpl.subject, text: tpl.text, html: tpl.html });
      } catch (correoError) {
        console.error('Error al enviar correo de notificación:', correoError);
      }

      res.status(200).json({
        success: true,
        message: 'Contraseña actualizada exitosamente'
      });
    } catch (error) {
      console.error('Error al cambiar contraseña:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error al cambiar contraseña' 
      });
    }
  }

  // Desactivar (eliminar) cuenta de usuario
  static async desactivarCuenta(req, res) {
    try {
      const { id } = req.body;
      if (!id) {
        return res.status(400).json({ success: false, message: 'ID de usuario requerido' });
      }
      // Buscar datos del usuario para el correo
      const usuario = await modelo.buscarPorId(id);
      await modelo.desactivarUsuario(id);
      // Enviar correo de notificación
      if (usuario && usuario.correo) {
        const tpl = Plantillas.cuentaEliminada({ nombre: usuario.nombres });
        await enviarCorreo({ to: usuario.correo, subject: tpl.subject, text: tpl.text, html: tpl.html });
      }
      res.status(200).json({ success: true, message: 'Cuenta desactivada correctamente' });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Error al desactivar la cuenta' });
    }
  }

  static verCampos(doc, name, tel, email, contra) {
        if (!doc || !name || !tel || !email || !contra) {
            return 'Todos los campos son obligatorios.';
        }
        return null; // no encontro campos vacios
    }//cerrar verCampos
 static verDoc(doc) {
        if (!/^\d{8,10}$/.test(doc)) {
            return 'La identificación debe tener entre 8 y 10 dígitos numéricos.';
        } else {
            return null; // Todo bien
        }
    }//cerrar documento
    //verificar nombres completos
    static verNom(name) {
        const nom = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]{3,100}$/;
        if (!nom.test(name)) {
            return 'Nombres y apellidos invalidos minimo 3 caracteres o maximo 100 solo letras minuscula o Mayuscula';
        } else {
            return null;
        }
    }
    //verificar telefono
    static verTel(tel) {
        if (!/^\d{10}$/.test(tel)) {
            return 'El teléfono debe tener exactamente 10 dígitos numéricos.';
        } else {
            return null; // todo bien
        }
    }
     //validar correo
    static verCor(email) {
        const er = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!er.test(email) || email.length > 200) {
            return 'Correo inválido. Ejemplo válido: ejemplo@email.com';
        } else {
            return null;
        }
    }//cerrar veremail
    //validar contraseña
       static verCon(contra) {
        const key = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
        if (!key.test(contra)) {
            return 'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un símbolo especial.';
        } else {
            return null;
        }
    }
    
    
}//cerrar clase

module.exports = UsuarioControlador;

