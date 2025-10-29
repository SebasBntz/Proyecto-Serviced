-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: localhost:3306
-- Tiempo de generación: 19-08-2025 a las 15:09:40
-- Versión del servidor: 8.0.30
-- Versión de PHP: 8.1.10

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `serviced`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `detalles`
--

CREATE TABLE `detalles` (
  `idDetalles` int NOT NULL,
  `idFactura` int NOT NULL,
  `idregProducto` int NOT NULL,
  `cantidad` int NOT NULL,
  `precioUnitario` double(10,2) NOT NULL,
  `subtotal` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Disparadores `detalles`
--
DELIMITER $$
CREATE TRIGGER `gestionar_stock_antes_insertar_detalle` BEFORE INSERT ON `detalles` FOR EACH ROW BEGIN
    DECLARE stock_actual INT;
    DECLARE nuevo_stock INT;
    DECLARE precio_unitario DECIMAL(10,2);
    
    -- Obtener el stock actual y precio unitario del producto
    SELECT rp.stock, rp.precioVenta 
    INTO stock_actual, precio_unitario
    FROM regproductos rp 
    WHERE rp.idregProducto = NEW.idregProducto;
    
    -- Verificar que el stock sea suficiente
    IF stock_actual < NEW.cantidad THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Stock insuficiente para la cantidad solicitada';
    END IF;
    
    -- Calcular el nuevo stock
    SET nuevo_stock = stock_actual - NEW.cantidad;
    
    -- Actualizar el stock en regproductos
    UPDATE regproductos 
    SET stock = nuevo_stock 
    WHERE idregProducto = NEW.idregProducto;
    
    -- Cambiar estado a 'No disponible' si el stock llega a cero
    IF nuevo_stock = 0 THEN
        UPDATE regproductos 
        SET estado = 'No disponible' 
        WHERE idregProducto = NEW.idregProducto;
    END IF;
    
    -- Calcular automáticamente el subtotal
    SET NEW.subtotal = NEW.precioUnitario * NEW.cantidad;
    
    -- Verificar que el precio unitario coincida con el precio de venta
    IF NEW.precioUnitario != precio_unitario THEN
        SET NEW.precioUnitario = precio_unitario;
    END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `facturas`
--

CREATE TABLE `facturas` (
  `idFactura` int NOT NULL,
  `idUsuario` int NOT NULL,
  `fecha` varchar(30) COLLATE utf8mb4_general_ci NOT NULL,
  `estado` varchar(30) COLLATE utf8mb4_general_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `perfil`
--

CREATE TABLE `perfil` (
  `idPerfil` int NOT NULL,
  `documento` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `nombres` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `telefono` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `correo` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `respuesta1` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `respuesta2` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `respuesta3` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `direccion` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `fechaexpedicion` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `perfil`
--

INSERT INTO `perfil` (`idPerfil`, `documento`, `nombres`, `telefono`, `correo`, `respuesta1`, `respuesta2`, `respuesta3`, `direccion`, `fechaexpedicion`) VALUES
(4, '1234567890', 'Juan Perez', '3013333333', 'juanperez@gmail.com', NULL, NULL, NULL, NULL, NULL),
(9, '123456789', 'pedro', '3012548965', 'pedro123@g.co', NULL, NULL, NULL, NULL, NULL),
(11, '123456975', 'pedrito', '3012548956', 'pedro123@gm.co', NULL, NULL, NULL, NULL, NULL),
(12, '1254785632', 'maria', '3015874125', 'maria@g.com', NULL, NULL, NULL, NULL, NULL),
(13, '1245985745', 'Sofia', '3015784521', 'Sofia@gmail.com', NULL, NULL, NULL, NULL, NULL),
(50, '1024578457', 'Maria Moncada', '3245124785', 'MariaM@gm.com', NULL, NULL, NULL, NULL, NULL),
(78, '1017927145', 'Sebastián', '3016908732', 'sebastianjey@gmail.com', '¿En qué ciudad naciste?|$2b$05$4u/f/GcUHG5cOpRbGdbVZOshwkEE9h9yWMcufdpAObQzpROBLrCSO', '¿Cuál es tu color favorito?|$2b$05$BxtGmVdsFhtlyzwTRv9rQON1/bEC9sP4pw3Jt7v7Eyjxax.NgalJO', '¿Cuál es el nombre de tu mejor amigo de la infancia?|$2b$05$RPQU2a1EdSL6W/fFgsEyhOKspjJcSNmfnpi3XHRGPTrMkRvnq8g1a', 'Cr 99 # 54', '25/24/52');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `productos`
--

CREATE TABLE `productos` (
  `idProducto` int NOT NULL,
  `producto` varchar(50) COLLATE utf8mb4_general_ci NOT NULL,
  `descripcion` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `estado` varchar(30) COLLATE utf8mb4_general_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `productos`
--

INSERT INTO `productos` (`idProducto`, `producto`, `descripcion`, `estado`) VALUES
(1, 'Hamburguesa Clásica', 'Carne de res, lechuga, tomate, cebolla y queso', 'Activo'),
(2, 'Hamburguesa Doble', 'Doble carne, doble queso, bacon y vegetales', 'Activo'),
(3, 'Hamburguesa Vegetariana', 'Proteína vegetal, lechuga, tomate y aguacate', 'Activo'),
(4, 'Hamburguesa BBQ', 'Carne con salsa BBQ, cebolla caramelizada y queso', 'Activo'),
(5, 'Hamburguesa Hawaiana', 'Carne, jamón, piña y queso', 'Activo'),
(6, 'Hamburguesa Mexicana', 'Carne, jalapeños, guacamole y queso', 'Activo');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `regproductos`
--

CREATE TABLE `regproductos` (
  `idregProducto` int NOT NULL,
  `idproducto` int NOT NULL,
  `cantidad` int NOT NULL,
  `stock` int NOT NULL,
  `precioCompra` double(10,2) NOT NULL,
  `precioVenta` double(10,2) NOT NULL,
  `fechaReg` varchar(35) COLLATE utf8mb4_general_ci NOT NULL,
  `fechaVen` varchar(35) COLLATE utf8mb4_general_ci NOT NULL,
  `lote` varchar(30) COLLATE utf8mb4_general_ci NOT NULL,
  `estado` varchar(30) COLLATE utf8mb4_general_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `regproductos`
--

INSERT INTO `regproductos` (`idregProducto`, `idproducto`, `cantidad`, `stock`, `precioCompra`, `precioVenta`, `fechaReg`, `fechaVen`, `lote`, `estado`) VALUES
(1, 1, 100, 50, 8000.00, 15000.00, '2025-01-01', '2025-12-31', 'LOTE001', 'Disponible'),
(2, 2, 80, 40, 12000.00, 22000.00, '2025-01-01', '2025-12-31', 'LOTE002', 'Disponible'),
(3, 3, 60, 30, 10000.00, 18000.00, '2025-01-01', '2025-12-31', 'LOTE003', 'Disponible'),
(4, 4, 90, 45, 11000.00, 19000.00, '2025-01-01', '2025-12-31', 'LOTE004', 'Disponible'),
(5, 5, 70, 35, 13000.00, 20000.00, '2025-01-01', '2025-12-31', 'LOTE005', 'Disponible'),
(6, 6, 85, 42, 12000.00, 21000.00, '2025-01-01', '2025-12-31', 'LOTE006', 'Disponible');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `token`
--

CREATE TABLE `token` (
  `idToken` int NOT NULL,
  `usuario` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `rol` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `correo` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `llave` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `fecha` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `token`
--

INSERT INTO `token` (`idToken`, `usuario`, `rol`, `correo`, `llave`, `fecha`) VALUES
(60, 'Sebastián Benítez', 'Cliente', NULL, '7e0921dbf43ebd8091a3c1f1bc84e1afc7a42628ca7a523197f84908233c74e4', '2025-08-19 13:50:31'),
(61, 'Sebastián Benítez', 'Cliente', NULL, '9d8cf3690393bee9559532422937ee3d8c3b05af0641c6dd113fe24e0848fa9e', '2025-08-19 13:52:45'),
(62, 'Sebastián Benítez', 'Cliente', NULL, 'c688880eaa3b2288b669488d0b8793ff5113deb395c0e8c05ec3bbaa6dc02d95', '2025-08-19 13:55:14'),
(63, 'Sebastián Benítez', 'Cliente', NULL, '8215e99acba72972132770a26de96b8457c58dfea599a56b1b55af0bf2b5f0e0', '2025-08-19 13:58:01');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int NOT NULL,
  `documento` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `nombres` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `telefono` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `correo` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `contrasena` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `rol` enum('Cliente','Administrador','Profesional') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT 'Cliente',
  `estado` enum('Activo','Inactivo','Bloqueado') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT 'Activo',
  `intentos_fallidos` int NOT NULL DEFAULT '0',
  `fecha_registro` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `documento`, `nombres`, `telefono`, `correo`, `contrasena`, `rol`, `estado`, `intentos_fallidos`, `fecha_registro`) VALUES
(4, '1234567890', 'Juan Perez', '3013333333', 'juanperez@gmail.com', '$2b$10$Hs14aAw0muFqeLjNapsi2u5e0JsaAy2zl4MmJB36em4hPBzn.waKC', 'Cliente', 'Activo', 0, '2025-05-14 21:27:39'),
(9, '123456789', 'pedro', '3012548965', 'pedro123@g.co', '$2b$10$V5Y/x0kjfWSQv4ta0ySZFOYvZPFt8n9IBJRLH.GIoX46AIb6amOMC', 'Cliente', 'Activo', 0, '2025-05-27 20:19:31'),
(11, '123456975', 'pedrito', '3012548956', 'pedro123@gm.co', '$2b$10$IozSeTBgbvHX/EHE1aTZseNFMRQuzpFT0mAjGtY7yntKJuFnVmVyy', 'Cliente', 'Activo', 0, '2025-05-27 20:44:54'),
(12, '1254785632', 'maria', '3015874125', 'maria@g.com', '$2b$10$V1Pv0/Nquc6eZBO1UxcPheWdlpPE/zICbwZAugmPeZZMuJKxdALki', 'Cliente', 'Bloqueado', 3, '2025-05-27 23:01:35'),
(13, '1245985745', 'Sofia', '3015784521', 'Sofia@gmail.com', '$2b$10$yPGxMS/MWLG3Br8K2ul2MOoSFEZSmBs7z8K20Z8IBj9Rzc9bD6BC2', 'Cliente', 'Activo', 0, '2025-05-28 01:00:45'),
(50, '1024578457', 'Maria Moncada', '3245124785', 'MariaM@gm.com', '$2b$10$ByHhSq4DEPZm.wGIc9w1SeM2RN7S8fQV1yZDQUKwpOcIsIdLETryO', 'Cliente', 'Activo', 0, '2025-06-11 02:23:57'),
(78, '1017927145', 'Sebastián Benítez', '3016908732', 'sebastianjey@gmail.com', '$2b$10$GxQsL7WOQe3ZRZ1KeC3Ej.xWP/g5Jy9Z7jvnc2zvg25x6lenKwWQa', 'Cliente', 'Activo', 0, '2025-08-19 13:50:17');

--
-- Disparadores `usuarios`
--
DELIMITER $$
CREATE TRIGGER `crear_perfil_despues_usuario` AFTER INSERT ON `usuarios` FOR EACH ROW BEGIN
  INSERT INTO perfil (
    idPerfil,
    documento,
    nombres,
    telefono,
    correo
  ) VALUES (
    NEW.id,
    NEW.documento,
    NEW.nombres,
    NEW.telefono,
    NEW.correo
  );
END
$$
DELIMITER ;

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `detalles`
--
ALTER TABLE `detalles`
  ADD PRIMARY KEY (`idDetalles`),
  ADD KEY `idFactura` (`idFactura`),
  ADD KEY `idFactura_2` (`idFactura`),
  ADD KEY `idregProducto` (`idregProducto`);

--
-- Indices de la tabla `facturas`
--
ALTER TABLE `facturas`
  ADD PRIMARY KEY (`idFactura`),
  ADD KEY `idUsuario` (`idUsuario`) USING BTREE;

--
-- Indices de la tabla `perfil`
--
ALTER TABLE `perfil`
  ADD PRIMARY KEY (`idPerfil`),
  ADD UNIQUE KEY `documento` (`documento`),
  ADD UNIQUE KEY `telefono` (`telefono`),
  ADD UNIQUE KEY `correo` (`correo`);

--
-- Indices de la tabla `productos`
--
ALTER TABLE `productos`
  ADD PRIMARY KEY (`idProducto`),
  ADD UNIQUE KEY `producto` (`producto`);

--
-- Indices de la tabla `regproductos`
--
ALTER TABLE `regproductos`
  ADD PRIMARY KEY (`idregProducto`),
  ADD UNIQUE KEY `idproducto` (`idproducto`);

--
-- Indices de la tabla `token`
--
ALTER TABLE `token`
  ADD PRIMARY KEY (`idToken`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `documento` (`documento`),
  ADD UNIQUE KEY `telefono` (`telefono`),
  ADD UNIQUE KEY `correo` (`correo`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `detalles`
--
ALTER TABLE `detalles`
  MODIFY `idDetalles` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `facturas`
--
ALTER TABLE `facturas`
  MODIFY `idFactura` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `productos`
--
ALTER TABLE `productos`
  MODIFY `idProducto` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `token`
--
ALTER TABLE `token`
  MODIFY `idToken` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=64;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=79;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `detalles`
--
ALTER TABLE `detalles`
  ADD CONSTRAINT `detalles_ibfk_1` FOREIGN KEY (`idFactura`) REFERENCES `facturas` (`idFactura`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `detalles_ibfk_2` FOREIGN KEY (`idregProducto`) REFERENCES `regproductos` (`idregProducto`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `facturas`
--
ALTER TABLE `facturas`
  ADD CONSTRAINT `facturas_ibfk_1` FOREIGN KEY (`idUsuario`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `regproductos`
--
ALTER TABLE `regproductos`
  ADD CONSTRAINT `regproductos_ibfk_1` FOREIGN KEY (`idregProducto`) REFERENCES `productos` (`idProducto`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
