# Panel PlatArte

PHP + MySQL en el hosting de Hostinger. Se abre en `https://platarte.com/panel/` (enlace "Acceso" al pie de la tienda).

## Qué incluye
- **Inicio**: ventas del día y del mes, por cobrar, gastos, pedidos web por confirmar, próximas ferias y productos por agotarse.
- **Punto de venta**: eliges dónde vendes (bodega, carpa 1, carpa 2 o una feria), buscas la pieza, descuentos, efectivo/tarjeta/transferencia, anticipos, ticket imprimible (80 mm) y por WhatsApp. Descuenta la existencia de ese lugar.
- **Inventario**: productos con fotos, variantes (talla, medida, piedra), precio, precio anterior, costo y existencia por lugar. Entradas de mercancía, ajustes, CSV y faltantes.
- **Carpas, ferias y traspasos**: lugares donde hay mercancía y traspasos entre ellos (p. ej. llevar piezas de la bodega a una feria y regresar lo que sobró).
- **Ferias y eventos (web)**: fechas, lugar, horario, foto y mapa. Los eventos visibles aparecen solos en la tienda en "Dónde encontrarnos".
- **Ventas y pedidos**: historial, pedidos de la tienda (WhatsApp y pago con tarjeta por Mercado Pago), cobros parciales, envío con guía, cancelaciones y carritos sin terminar.
- **Clientes, cotizaciones, gastos, reportes y usuarios** (dueño y vendedores, hasta 8).
- **Ajustes**: datos del negocio (teléfono, dirección, redes), texto de "Nosotros", costo de envío, pausa de la tienda y lugar del que sale la mercancía de la web.

## Instalación
1. Crear la base de datos MySQL en Hostinger.
2. Copiar `config.ejemplo.php` a `platarte-panel.config.php` **fuera de public_html** y llenar los datos.
3. Abrir `https://platarte.com/panel/instalar.php`, crear al usuario dueño y borrar `instalar.php`.
4. Pagos y envíos: `https://platarte.com/pagos/configurar.php` (Mercado Pago, Envia.com, correo SMTP).
