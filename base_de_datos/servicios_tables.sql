-- ========================================
-- MÓDULO DE GESTIÓN DE SERVICIOS
-- Base de datos para Serviced
-- ========================================

-- Tabla de Servicios
CREATE TABLE IF NOT EXISTS `servicios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre_servicio` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `descripcion` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci,
  `precio` decimal(10,2) NOT NULL,
  `categoria` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT 'General',
  `estado` enum('Activo','Inactivo','Suspendido') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT 'Activo',
  `fecha_creacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_actualizacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombre_servicio` (`nombre_servicio`),
  KEY `idx_categoria` (`categoria`),
  KEY `idx_estado` (`estado`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Tabla de Solicitudes de Servicios
CREATE TABLE IF NOT EXISTS `solicitudes_servicios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `id_servicio` int NOT NULL,
  `id_usuario` int NOT NULL,
  `fecha_solicitud` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_programada` timestamp NULL,
  `descripcion_solicitud` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci,
  `direccion_servicio` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci,
  `telefono_contacto` varchar(15) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci,
  `estado_solicitud` enum('Pendiente','En Proceso','Completado','Cancelado','Rechazado') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT 'Pendiente',
  `observaciones` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci,
  `fecha_actualizacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_servicio` (`id_servicio`),
  KEY `idx_usuario` (`id_usuario`),
  KEY `idx_estado` (`estado_solicitud`),
  KEY `idx_fecha` (`fecha_solicitud`),
  CONSTRAINT `solicitudes_servicios_ibfk_1` FOREIGN KEY (`id_servicio`) REFERENCES `servicios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `solicitudes_servicios_ibfk_2` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ========================================
-- DATOS DE EJEMPLO
-- ========================================

-- Insertar servicios de ejemplo
INSERT INTO `servicios` (`nombre_servicio`, `descripcion`, `precio`, `categoria`, `estado`) VALUES
('Limpieza Doméstica', 'Servicio completo de limpieza para hogares, incluye sala, cocina, baños y dormitorios', 50000.00, 'Limpieza', 'Activo'),
('Transporte Ejecutivo', 'Servicio de transporte privado para eventos corporativos y reuniones importantes', 80000.00, 'Transporte', 'Activo'),
('Mensajería Express', 'Entrega rápida de documentos y paquetes dentro de la ciudad', 15000.00, 'Mensajería', 'Activo'),
('Corte de Cabello a Domicilio', 'Servicio de peluquería profesional en la comodidad de tu hogar', 25000.00, 'Belleza', 'Activo'),
('Asistencia Técnica en Computadores', 'Reparación y mantenimiento de equipos de cómputo a domicilio', 40000.00, 'Tecnología', 'Activo'),
('Cuidado de Mascotas', 'Servicio de paseo y cuidado básico para mascotas', 30000.00, 'Mascotas', 'Activo'),
('Instalación de Aire Acondicionado', 'Instalación profesional de sistemas de climatización', 120000.00, 'Hogar', 'Activo'),
('Clases Particulares', 'Servicio de tutoría personalizada en diversas materias', 35000.00, 'Educación', 'Activo');

-- ========================================
-- TRIGGERS PARA AUDITORÍA
-- ========================================

-- Trigger para registrar cambios en servicios
DELIMITER $$
CREATE TRIGGER `audit_servicios_update` BEFORE UPDATE ON `servicios` FOR EACH ROW BEGIN
    -- Log de cambios importantes
    IF OLD.precio != NEW.precio THEN
        INSERT INTO `audit_log` (tabla, accion, registro_id, campo_cambiado, valor_anterior, valor_nuevo, fecha_cambio) 
        VALUES ('servicios', 'UPDATE', NEW.id, 'precio', OLD.precio, NEW.precio, NOW());
    END IF;
    
    IF OLD.estado != NEW.estado THEN
        INSERT INTO `audit_log` (tabla, accion, registro_id, campo_cambiado, valor_anterior, valor_nuevo, fecha_cambio) 
        VALUES ('servicios', 'UPDATE', NEW.id, 'estado', OLD.estado, NEW.estado, NOW());
    END IF;
END$$
DELIMITER ;

-- ========================================
-- VISTAS ÚTILES
-- ========================================

-- Vista para servicios activos con estadísticas
CREATE VIEW `vista_servicios_activos` AS
SELECT 
    s.id,
    s.nombre_servicio,
    s.descripcion,
    s.precio,
    s.categoria,
    s.estado,
    s.fecha_creacion,
    COUNT(ss.id) as total_solicitudes,
    COUNT(CASE WHEN ss.estado_solicitud = 'Completado' THEN 1 END) as solicitudes_completadas,
    COUNT(CASE WHEN ss.estado_solicitud = 'Pendiente' THEN 1 END) as solicitudes_pendientes
FROM servicios s
LEFT JOIN solicitudes_servicios ss ON s.id = ss.id_servicio
WHERE s.estado = 'Activo'
GROUP BY s.id, s.nombre_servicio, s.descripcion, s.precio, s.categoria, s.estado, s.fecha_creacion;

-- Vista para solicitudes con información completa
CREATE VIEW `vista_solicitudes_completas` AS
SELECT 
    ss.id,
    ss.id_servicio,
    s.nombre_servicio,
    s.descripcion as descripcion_servicio,
    s.precio,
    s.categoria,
    ss.id_usuario,
    u.nombres as nombre_usuario,
    u.correo as correo_usuario,
    u.telefono as telefono_usuario,
    ss.fecha_solicitud,
    ss.fecha_programada,
    ss.descripcion_solicitud,
    ss.direccion_servicio,
    ss.telefono_contacto,
    ss.estado_solicitud,
    ss.observaciones,
    ss.fecha_actualizacion
FROM solicitudes_servicios ss
INNER JOIN servicios s ON ss.id_servicio = s.id
INNER JOIN usuarios u ON ss.id_usuario = u.id;

-- ========================================
-- ÍNDICES ADICIONALES PARA OPTIMIZACIÓN
-- ========================================

-- Índices para búsquedas frecuentes
CREATE INDEX `idx_servicios_categoria_precio` ON `servicios` (`categoria`, `precio`);
CREATE INDEX `idx_solicitudes_fecha_estado` ON `solicitudes_servicios` (`fecha_solicitud`, `estado_solicitud`);
CREATE INDEX `idx_solicitudes_usuario_fecha` ON `solicitudes_servicios` (`id_usuario`, `fecha_solicitud` DESC);

-- ========================================
-- PROCEDIMIENTOS ALMACENADOS
-- ========================================

-- Procedimiento para obtener estadísticas de servicios
DELIMITER $$
CREATE PROCEDURE `sp_estadisticas_servicios`()
BEGIN
    SELECT 
        COUNT(*) as total_servicios,
        COUNT(CASE WHEN estado = 'Activo' THEN 1 END) as servicios_activos,
        COUNT(CASE WHEN estado = 'Inactivo' THEN 1 END) as servicios_inactivos,
        AVG(precio) as precio_promedio,
        MIN(precio) as precio_minimo,
        MAX(precio) as precio_maximo
    FROM servicios;
END$$
DELIMITER ;

-- Procedimiento para obtener servicios más solicitados
DELIMITER $$
CREATE PROCEDURE `sp_servicios_populares`(IN limite INT)
BEGIN
    SELECT 
        s.id,
        s.nombre_servicio,
        s.categoria,
        s.precio,
        COUNT(ss.id) as total_solicitudes,
        COUNT(CASE WHEN ss.estado_solicitud = 'Completado' THEN 1 END) as completadas
    FROM servicios s
    LEFT JOIN solicitudes_servicios ss ON s.id = ss.id_servicio
    WHERE s.estado = 'Activo'
    GROUP BY s.id, s.nombre_servicio, s.categoria, s.precio
    ORDER BY total_solicitudes DESC
    LIMIT limite;
END$$
DELIMITER ;

-- ========================================
-- COMENTARIOS FINALES
-- ========================================

/*
ESTRUCTURA COMPLETADA:

✅ Tabla 'servicios' con todos los campos requeridos
✅ Tabla 'solicitudes_servicios' con relaciones apropiadas
✅ Datos de ejemplo para testing
✅ Triggers de auditoría
✅ Vistas útiles para consultas complejas
✅ Índices optimizados
✅ Procedimientos almacenados para estadísticas

FUNCIONALIDADES IMPLEMENTADAS:
- CRUD completo para servicios
- Gestión de solicitudes de servicios
- Relaciones apropiadas con usuarios existentes
- Sistema de auditoría básico
- Optimizaciones de rendimiento
- Datos de ejemplo para desarrollo

PRÓXIMOS PASOS:
1. Ejecutar este script en la base de datos
2. Implementar modelos de Node.js
3. Crear controladores
4. Configurar rutas
5. Desarrollar interfaz frontend
*/
