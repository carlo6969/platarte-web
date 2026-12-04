<?php
/* COPIA este archivo FUERA de public_html con el nombre platarte-panel.config.php
 * (en Hostinger: /home/<usuario>/domains/<dominio>/platarte-panel.config.php)
 * y llena los datos reales. NUNCA subas el archivo real al repositorio. */
return [
    'driver' => 'mysql',
    'host'   => 'localhost',
    'port'   => 3306,
    'db'     => 'u000000000_platarte',
    'user'   => 'u000000000_platarte',
    'pass'   => 'CONTRASEÑA',
    'clave_instalacion' => 'una-clave-para-poder-usar-instalar.php',
    // Opcionales
    // 'dir_subidas' => '/home/<usuario>/domains/<dominio>/public_html/subidas',   // por defecto: <sitio>/subidas
    // 'origenes' => ['https://platarte.com', 'https://www.platarte.com'],         // dominios que pueden mandar pedidos
    // 'callmebot_apikey' => '', 'callmebot_phone' => '52XXXXXXXXXX', 'notificar_email' => '',
];
