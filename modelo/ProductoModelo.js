const conexion = require('./bd/conexion');

class ProductoModelo {
    // Obtener todos los productos disponibles
    async obtenerProductosDisponibles() {
        try {
            const query = `
                SELECT 
                    rp.idregProducto,
                    p.producto as nombre,
                    p.descripcion,
                    rp.precioVenta as precio,
                    rp.stock,
                    rp.estado,
                    rp.fechaReg,
                    rp.fechaVen,
                    rp.lote
                FROM regproductos rp
                INNER JOIN productos p ON rp.idproducto = p.idProducto
                WHERE rp.estado IN ('Disponible', 'No disponible')
                ORDER BY (rp.stock <= 0) ASC, p.producto
            `;
            
            const filas = await conexion.query(query);
            
            return filas;
            
        } catch (error) {
            console.error('Error en ProductoModelo.obtenerProductosDisponibles:', error);
            throw error;
        }
    }

    // Obtener un producto específico
    async obtenerProducto(idregProducto) {
        try {
            const query = `
                SELECT 
                    rp.idregProducto,
                    p.producto as nombre,
                    p.descripcion,
                    rp.precioVenta as precio,
                    rp.stock,
                    rp.estado,
                    rp.fechaReg,
                    rp.fechaVen,
                    rp.lote,
                    rp.precioCompra
                FROM regproductos rp
                INNER JOIN productos p ON rp.idproducto = p.idProducto
                WHERE rp.idregProducto = ?
            `;
            
            const filas = await conexion.query(query, [idregProducto]);
            
            if (filas.length === 0) {
                return null;
            }
            
            return filas[0];
            
        } catch (error) {
            console.error('Error en ProductoModelo.obtenerProducto:', error);
            throw error;
        }
    }

    // Obtener productos por categoría
    async obtenerProductosPorCategoria(categoria) {
        try {
            const query = `
                SELECT 
                    rp.idregProducto,
                    p.producto as nombre,
                    p.descripcion,
                    rp.precioVenta as precio,
                    rp.stock,
                    rp.estado,
                    rp.fechaReg,
                    rp.fechaVen,
                    rp.lote
                FROM regproductos rp
                INNER JOIN productos p ON rp.idproducto = p.idProducto
                WHERE rp.stock > 0 AND rp.estado = 'Disponible'
                AND LOWER(p.producto) LIKE LOWER(?)
                ORDER BY p.producto
            `;
            
            const filas = await conexion.query(query, [`%${categoria}%`]);
            
            return filas;
            
        } catch (error) {
            console.error('Error en ProductoModelo.obtenerProductosPorCategoria:', error);
            throw error;
        }
    }

    // Buscar productos por nombre
    async buscarProductos(nombre) {
        try {
            const query = `
                SELECT 
                    rp.idregProducto,
                    p.producto as nombre,
                    p.descripcion,
                    rp.precioVenta as precio,
                    rp.stock,
                    rp.estado,
                    rp.fechaReg,
                    rp.fechaVen,
                    rp.lote
                FROM regproductos rp
                INNER JOIN productos p ON rp.idproducto = p.idProducto
                WHERE rp.stock > 0 AND rp.estado = 'Disponible'
                AND (LOWER(p.producto) LIKE LOWER(?) OR LOWER(p.descripcion) LIKE LOWER(?))
                ORDER BY p.producto
            `;
            
            const filas = await conexion.query(query, [`%${nombre}%`, `%${nombre}%`]);
            
            return filas;
            
        } catch (error) {
            console.error('Error en ProductoModelo.buscarProductos:', error);
            throw error;
        }
    }

    // Obtener productos con stock bajo
    async obtenerProductosStockBajo(limite = 10) {
        try {
            const query = `
                SELECT 
                    rp.idregProducto,
                    p.producto as nombre,
                    p.descripcion,
                    rp.precioVenta as precio,
                    rp.stock,
                    rp.estado,
                    rp.fechaReg,
                    rp.fechaVen,
                    rp.lote
                FROM regproductos rp
                INNER JOIN productos p ON rp.idproducto = p.idProducto
                WHERE rp.stock <= ? AND rp.estado = 'Disponible'
                ORDER BY rp.stock ASC
                LIMIT ?
            `;
            
            const filas = await conexion.query(query, [limite, parseInt(limite)]);
            
            return filas;
            
        } catch (error) {
            console.error('Error en ProductoModelo.obtenerProductosStockBajo:', error);
            throw error;
        }
    }

    // Actualizar stock de un producto
    async actualizarStock(idregProducto, nuevoStock) {
        try {
            const query = `
                UPDATE regproductos 
                SET stock = ?, 
                    estado = CASE 
                        WHEN ? > 0 THEN 'Disponible' 
                        ELSE 'No disponible' 
                    END
                WHERE idregProducto = ?
            `;
            
            const resultado = await conexion.query(query, [nuevoStock, nuevoStock, idregProducto]);
            
            if (resultado.affectedRows === 0) {
                return null;
            }
            
            // Obtener el producto actualizado
            const productoActualizado = await this.obtenerProducto(idregProducto);
            
            return productoActualizado;
            
        } catch (error) {
            console.error('Error en ProductoModelo.actualizarStock:', error);
            throw error;
        }
    }

    // Obtener productos próximos a vencer
    async obtenerProductosProximosAVencer(dias = 30) {
        try {
            const query = `
                SELECT 
                    rp.idregProducto,
                    p.producto as nombre,
                    p.descripcion,
                    rp.precioVenta as precio,
                    rp.stock,
                    rp.estado,
                    rp.fechaReg,
                    rp.fechaVen,
                    rp.lote,
                    DATEDIFF(rp.fechaVen, CURDATE()) as diasParaVencer
                FROM regproductos rp
                INNER JOIN productos p ON rp.idproducto = p.idProducto
                WHERE rp.fechaVen IS NOT NULL 
                AND rp.fechaVen != ''
                AND STR_TO_DATE(rp.fechaVen, '%Y-%m-%d') BETWEEN CURDATE() 
                AND DATE_ADD(CURDATE(), INTERVAL ? DAY)
                AND rp.stock > 0
                ORDER BY rp.fechaVen ASC
            `;
            
            const filas = await conexion.query(query, [dias]);
            
            return filas;
            
        } catch (error) {
            console.error('Error en ProductoModelo.obtenerProductosProximosAVencer:', error);
            throw error;
        }
    }
}

module.exports = new ProductoModelo(); 