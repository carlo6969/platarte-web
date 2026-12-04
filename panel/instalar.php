<?php
/* Instalador: crea las tablas, las ubicaciones iniciales (bodega y 2 carpas) y el usuario Dueño.
 * El catálogo empieza vacío: PlatArte sube sus productos, fotos y precios desde el panel.
 * Solo funciona mientras no exista ningún usuario. Después se bloquea solo. */
declare(strict_types=1);
require __DIR__ . '/inc/db.php';
require __DIR__ . '/inc/schema.php';
mk_errores(false);

/* Paso 0: si todavía no hay configuración, se captura aquí y se guarda en
 * public_html/demos/platarte-privado/ (carpeta bloqueada, fuera del clon de Git).
 * Solo funciona mientras no exista el archivo; después esta parte desaparece. */
if (!mk_config()) {
    $msg0 = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['db'])) {
        $c = ['driver' => 'mysql', 'host' => 'localhost', 'port' => 3306, 'db' => trim($_POST['db']), 'user' => trim($_POST['user']), 'pass' => (string) $_POST['pass'],
            'clave_instalacion' => (string) $_POST['clave'], 'origenes' => ['https://platarte.com', 'https://www.platarte.com']];
        try {
            new PDO('mysql:host=localhost;dbname=' . $c['db'] . ';charset=utf8mb4', $c['user'], $c['pass'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
            if (strlen($c['clave_instalacion']) < 10) throw new RuntimeException('La clave de instalación debe tener al menos 10 caracteres.');
            $dir = dirname(__DIR__, 2) . '/platarte-privado';
            if (!is_dir($dir)) mkdir($dir, 0750, true);
            file_put_contents($dir . '/.htaccess', "Require all denied\n");
            file_put_contents($dir . '/index.html', '');
            file_put_contents($dir . '/platarte-panel.config.php', "<?php\n/* Configuración privada del panel PlatArte. No se publica en Git. */\nreturn " . var_export($c, true) . ";\n", LOCK_EX);
            @chmod($dir . '/platarte-panel.config.php', 0640);
            header('Location: instalar.php'); exit;
        } catch (Throwable $e) { $msg0 = 'No se pudo conectar o guardar: ' . htmlspecialchars($e->getMessage()); }
    } ?><!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Configurar panel · PlatArte</title>
<link rel="stylesheet" href="assets/panel.css"></head><body class="login"><form class="login-card" method="post"><img src="../img/logo.webp" alt="PlatArte" class="login-logo"><h1>Conectar base de datos</h1>
<?php if ($msg0): ?><p class="alerta"><?= $msg0 ?></p><?php endif; ?>
<label>Base de datos<input name="db" required></label><label>Usuario<input name="user" required></label><label>Contraseña<input name="pass" type="password" required></label>
<label>Clave de instalación (invéntala, mínimo 10 caracteres)<input name="clave" type="password" minlength="10" required></label><button class="btn primario">Guardar y continuar</button></form></body></html>
<?php exit;
}

mk_instalar_schema();
// Ajustes y ubicaciones iniciales en cuanto la base está conectada.
mk_ubicaciones_base();
foreach (mk_datos() + ['gasto_cats' => 'Plata y material,Mercancía,Piedras y esmaltes,Renta de carpa,Cuotas de ferias,Transporte,Empaques,Envíos,Publicidad,Sueldos,Comisiones,Otros', 'schema_v' => (string) MK_SCHEMA_V] as $k => $v)
    if (val('SELECT 1 FROM ajustes WHERE clave=?', [$k]) === null) q('INSERT INTO ajustes (clave,valor) VALUES (?,?)', [$k, $v]);
$hay = (int) val('SELECT COUNT(*) FROM usuarios');
$msg = '';
if ($hay) { $msg = 'El panel ya está instalado. Entra en <a href="./">el panel</a>.'; }
elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $nombre = trim($_POST['nombre'] ?? ''); $email = strtolower(trim($_POST['email'] ?? '')); $pass = $_POST['pass'] ?? '';
    $clave = $_POST['clave'] ?? '';
    $cfg = mk_config();
    if (!empty($cfg['clave_instalacion']) && !hash_equals((string) $cfg['clave_instalacion'], $clave)) $msg = 'La clave de instalación no es correcta.';
    elseif (!$nombre || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($pass) < 8) $msg = 'Escribe nombre, un correo válido y una contraseña de al menos 8 caracteres.';
    else {
        insert('usuarios', ['nombre' => $nombre, 'email' => $email, 'pass_hash' => password_hash($pass, PASSWORD_DEFAULT), 'rol' => 'dueno', 'activo' => 1, 'creado' => ahora()]);
        $msg = 'Listo. Ya puedes <a href="./">entrar al panel</a> y subir tus productos en Inventario.';
        $hay = 1;
    }
}
?><!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Instalar panel · PlatArte</title>
<link rel="stylesheet" href="assets/panel.css"></head><body class="login">
<form class="login-card" method="post">
<img src="../img/logo.webp" alt="PlatArte" class="login-logo">
<h1>Crear tu cuenta</h1>
<?php if ($msg): ?><p class="alerta"><?= $msg ?></p><?php endif; ?>
<?php if (!$hay): ?>
<p class="muted">Crea la cuenta del Dueño con la clave que te dio APARECE. Después podrás agregar hasta <?= MK_MAX_USUARIOS ?> usuarios.</p>
<?php if (!empty(mk_config()['clave_instalacion'])): ?><label>Clave de instalación<input name="clave" type="password" required></label><?php endif; ?>
<label>Nombre<input name="nombre" required></label>
<label>Correo<input name="email" type="email" required></label>
<label>Contraseña<input name="pass" type="password" minlength="8" required></label>
<button class="btn primario">Instalar</button>
<?php endif; ?>
</form></body></html>
