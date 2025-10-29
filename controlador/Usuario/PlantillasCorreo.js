function baseTemplate({ titulo, saludo, cuerpo, ctaTexto, ctaHref, notaFinal }) {
  const servicios = [
    { icono: '🍔', nombre: 'Comida' },
    { icono: '🧹', nombre: 'Limpieza' },
    { icono: '🛠️', nombre: 'Soporte técnico' },
    { icono: '✂️', nombre: 'Belleza' }
  ];

  const serviciosHtml = servicios.map(s => `
    <div style="display:inline-flex;flex-direction:column;align-items:center;margin:0 10px 10px 10px;">
      <div style="font-size:28px;line-height:1.2">${s.icono}</div>
      <div style="font-size:12px;color:#1f2937;font-weight:600">${s.nombre}</div>
    </div>
  `).join('');

  return `
  <div style="background:#f5f7fb;padding:24px 12px;font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;">
    <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:18px;box-shadow:0 8px 24px rgba(17, 24, 39, .08);padding:28px 24px;text-align:center;">
      <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:14px;">
        <div style="width:28px;height:28px;border-radius:8px;background:#8b5cf6;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800">✓</div>
        <div style="font-size:22px;color:#111827;font-weight:800;letter-spacing:.3px">serviced</div>
      </div>
      <h1 style="font-size:24px;line-height:1.35;color:#111827;margin:10px 0 6px 0;font-weight:800">${titulo}</h1>
      ${saludo ? `<p style="color:#374151;font-size:16px;margin:8px 0 6px 0">${saludo}</p>` : ''}
      ${cuerpo ? `<p style="color:#4b5563;font-size:15px;margin:6px 0 16px 0">${cuerpo}</p>` : ''}

      <div style="margin:8px 0 18px 0;">${serviciosHtml}</div>

      ${ctaTexto && ctaHref ? `
        <a href="${ctaHref}" style="display:inline-block;background:#7C3AED;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:700;">${ctaTexto}</a>
      ` : ''}

      ${notaFinal ? `<p style="margin-top:18px;color:#6b7280;font-size:13px">${notaFinal}</p>` : ''}

      <p style="margin-top:22px;color:#7c3aed;font-weight:700">Serviced está para servirte 💜</p>
    </div>
  </div>`;
}

function bienvenida({ nombre, ctaHref = '#' }) {
  return {
    subject: '¡Gracias por unirte a Serviced! 🎉',
    text: `Hola ${nombre}, gracias por registrarte en Serviced.`,
    html: baseTemplate({
      titulo: '¡Gracias por unirte a Serviced!',
      saludo: `Hola <strong>${nombre}</strong> 👋`,
      cuerpo: 'Estás a punto de descubrir una forma más cómoda de resolver tu día a día desde una sola app.',
      ctaTexto: 'Comienza ahora',
      ctaHref
    })
  };
}

function recuperacion({ nombre }) {
  return {
    subject: 'Solicitud de recuperación de cuenta',
    text: `Hola ${nombre}, recibimos tu solicitud para recuperar la cuenta.`,
    html: baseTemplate({
      titulo: 'Recuperación de cuenta',
      saludo: `Hola <strong>${nombre}</strong> 👋`,
      cuerpo: 'Hemos recibido una solicitud para recuperar tu cuenta. Si fuiste tú, continúa con el proceso en la app. Si no, ignora este mensaje o contáctanos.'
    })
  };
}

function contrasenaActualizada({ nombre }) {
  return {
    subject: 'Tu contraseña ha sido actualizada',
    text: `Hola ${nombre}, tu contraseña fue actualizada exitosamente.`,
    html: baseTemplate({
      titulo: 'Contraseña actualizada ✅',
      saludo: `Hola <strong>${nombre}</strong>`,
      cuerpo: 'Tu contraseña ha sido actualizada correctamente. Si no fuiste tú, por favor contáctanos de inmediato.'
    })
  };
}

function cuentaEliminada({ nombre }) {
  return {
    subject: 'Tu cuenta ha sido eliminada',
    text: `Hola ${nombre}, tu cuenta fue eliminada correctamente.`,
    html: baseTemplate({
      titulo: 'Cuenta eliminada',
      saludo: `Hola <strong>${nombre}</strong>`,
      cuerpo: 'Tu cuenta ha sido eliminada correctamente. Gracias por haber sido parte de nuestra comunidad.'
    })
  };
}

module.exports = {
  bienvenida,
  recuperacion,
  contrasenaActualizada,
  cuentaEliminada
};


