-- Script para insertar productos de ejemplo en la base de datos
-- Ejecutar después de crear las tablas

-- Insertar productos en la tabla productos
INSERT INTO productos (idProducto, producto, descripcion, estado) VALUES
(1, 'Hamburguesa Clásica', 'Carne de res, lechuga, tomate, cebolla y queso', 'Activo'),
(2, 'Hamburguesa Doble', 'Doble carne, doble queso, bacon y vegetales', 'Activo'),
(3, 'Hamburguesa Vegetariana', 'Proteína vegetal, lechuga, tomate y aguacate', 'Activo'),
(4, 'Hamburguesa BBQ', 'Carne con salsa BBQ, cebolla caramelizada y queso', 'Activo'),
(5, 'Hamburguesa Hawaiana', 'Carne, jamón, piña y queso', 'Activo'),
(6, 'Hamburguesa Mexicana', 'Carne, jalapeños, guacamole y queso', 'Activo');

-- Insertar productos en la tabla regproductos
INSERT INTO regproductos (idregProducto, idproducto, cantidad, stock, precioCompra, precioVenta, fechaReg, fechaVen, lote, estado) VALUES
(1, 1, 100, 50, 8000.00, 15000.00, '2025-01-01', '2025-12-31', 'LOTE001', 'Disponible'),
(2, 2, 80, 40, 12000.00, 22000.00, '2025-01-01', '2025-12-31', 'LOTE002', 'Disponible'),
(3, 3, 60, 30, 10000.00, 18000.00, '2025-01-01', '2025-12-31', 'LOTE003', 'Disponible'),
(4, 4, 90, 45, 11000.00, 19000.00, '2025-01-01', '2025-12-31', 'LOTE004', 'Disponible'),
(5, 5, 70, 35, 13000.00, 20000.00, '2025-01-01', '2025-12-31', 'LOTE005', 'Disponible'),
(6, 6, 85, 42, 12000.00, 21000.00, '2025-01-01', '2025-12-31', 'LOTE006', 'Disponible');

-- Verificar que se insertaron correctamente
SELECT 
    rp.idregProducto,
    p.producto as nombre,
    p.descripcion,
    rp.precioVenta as precio,
    rp.stock,
    rp.estado
FROM regproductos rp
INNER JOIN productos p ON rp.idproducto = p.idProducto
ORDER BY rp.idregProducto; 