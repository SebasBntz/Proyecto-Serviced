// Script para verificar que el módulo de servicios esté funcionando
const http = require('http');

const options = {
  hostname: 'localhost',
  port: 4545,
  path: '/servicios',
  method: 'GET'
};

console.log('🔍 Verificando módulo de servicios...');
console.log('📡 Conectando a http://localhost:4545/servicios');

const req = http.request(options, (res) => {
  console.log(`✅ Status: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const response = JSON.parse(data);
      if (response.success) {
        console.log('✅ Módulo funcionando correctamente!');
        console.log(`📊 Servicios encontrados: ${response.total || 0}`);
        if (response.servicios && response.servicios.length > 0) {
          console.log('📋 Primeros servicios:');
          response.servicios.slice(0, 3).forEach((servicio, index) => {
            console.log(`   ${index + 1}. ${servicio.nombre_servicio} - $${servicio.precio}`);
          });
        }
      } else {
        console.log('❌ Error en la respuesta:', response.error);
      }
    } catch (error) {
      console.log('❌ Error al parsear respuesta:', error.message);
      console.log('📄 Respuesta recibida:', data);
    }
  });
});

req.on('error', (error) => {
  console.log('❌ Error de conexión:', error.message);
  console.log('💡 Asegúrate de que el servidor esté corriendo con: npm run dev');
});

req.end();
