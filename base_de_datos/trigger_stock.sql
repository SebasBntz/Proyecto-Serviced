-- Trigger para gestionar el stock y cálculos automáticos
-- Se ejecuta ANTES de insertar un detalle de factura

DELIMITER $$

CREATE TRIGGER `gestionar_stock_antes_insertar_detalle` 
BEFORE INSERT ON `detalles` 
FOR EACH ROW 
BEGIN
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
        SET MESSAGE_TEXT = 'Stock insuficiente. Stock disponible: ' || stock_actual || ', Cantidad solicitada: ' || NEW.cantidad;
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
    
END$$

DELIMITER ;

-- Trigger para gestionar el stock cuando se actualiza un detalle
DELIMITER $$

CREATE TRIGGER `gestionar_stock_antes_actualizar_detalle` 
BEFORE UPDATE ON `detalles` 
FOR EACH ROW 
BEGIN
    DECLARE stock_actual INT;
    DECLARE nuevo_stock INT;
    DECLARE precio_unitario DECIMAL(10,2);
    DECLARE diferencia_cantidad INT;
    
    -- Obtener el stock actual y precio unitario del producto
    SELECT rp.stock, rp.precioVenta 
    INTO stock_actual, precio_unitario
    FROM regproductos rp 
    WHERE rp.idregProducto = NEW.idregProducto;
    
    -- Calcular la diferencia en cantidad
    SET diferencia_cantidad = NEW.cantidad - OLD.cantidad;
    
    -- Si la cantidad aumentó, verificar stock disponible
    IF diferencia_cantidad > 0 THEN
        IF stock_actual < diferencia_cantidad THEN
            SIGNAL SQLSTATE '45000' 
            SET MESSAGE_TEXT = 'Stock insuficiente para aumentar la cantidad. Stock disponible: ' || stock_actual || ', Cantidad adicional necesaria: ' || diferencia_cantidad;
        END IF;
    END IF;
    
    -- Calcular el nuevo stock
    SET nuevo_stock = stock_actual - diferencia_cantidad;
    
    -- Actualizar el stock en regproductos
    UPDATE regproductos 
    SET stock = nuevo_stock 
    WHERE idregProducto = NEW.idregProducto;
    
    -- Cambiar estado a 'No disponible' si el stock llega a cero
    IF nuevo_stock = 0 THEN
        UPDATE regproductos 
        SET estado = 'No disponible' 
        WHERE idregProducto = NEW.idregProducto;
    ELSE
        -- Si hay stock disponible, cambiar estado a 'Disponible'
        UPDATE regproductos 
        SET estado = 'Disponible' 
        WHERE idregProducto = NEW.idregProducto;
    END IF;
    
    -- Calcular automáticamente el subtotal
    SET NEW.subtotal = NEW.precioUnitario * NEW.cantidad;
    
    -- Verificar que el precio unitario coincida con el precio de venta
    IF NEW.precioUnitario != precio_unitario THEN
        SET NEW.precioUnitario = precio_unitario;
    END IF;
    
END$$

DELIMITER ;

-- Trigger para restaurar stock cuando se elimina un detalle
DELIMITER $$

CREATE TRIGGER `restaurar_stock_despues_eliminar_detalle` 
AFTER DELETE ON `detalles` 
FOR EACH ROW 
BEGIN
    DECLARE stock_actual INT;
    DECLARE nuevo_stock INT;
    
    -- Obtener el stock actual
    SELECT rp.stock 
    INTO stock_actual
    FROM regproductos rp 
    WHERE rp.idregProducto = OLD.idregProducto;
    
    -- Restaurar el stock
    SET nuevo_stock = stock_actual + OLD.cantidad;
    
    -- Actualizar el stock en regproductos
    UPDATE regproductos 
    SET stock = nuevo_stock 
    WHERE idregProducto = OLD.idregProducto;
    
    -- Cambiar estado a 'Disponible' si ahora hay stock
    IF nuevo_stock > 0 THEN
        UPDATE regproductos 
        SET estado = 'Disponible' 
        WHERE idregProducto = OLD.idregProducto;
    END IF;
    
END$$

DELIMITER ; 