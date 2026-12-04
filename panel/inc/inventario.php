<?php
declare(strict_types=1);

/* ---------- Inventario por ubicación ----------
 * variantes.existencia es el TOTAL de piezas (lo que ve la tienda en línea).
 * existencias guarda cuántas hay en cada ubicación (bodega, carpas, ferias). La suma siempre es igual al total. */

/* Ubicación principal: la primera bodega activa (de ahí salen los pedidos de la web). */
function ubic_principal(): int {
    static $id = null;
    if ($id) return $id;
    $id = (int) (ajuste('ubic_web') ?: 0);
    if (!$id || !val('SELECT 1 FROM ubicaciones WHERE id=? AND activo=1', [$id]))
        $id = (int) val("SELECT id FROM ubicaciones WHERE activo=1 ORDER BY CASE WHEN tipo='bodega' THEN 0 ELSE 1 END, orden, id LIMIT 1");
    if (!$id) { require_once __DIR__ . '/schema.php'; mk_ubicaciones_base(); $id = (int) val('SELECT id FROM ubicaciones ORDER BY orden, id LIMIT 1'); }
    return $id;
}

/* Suma (o resta) piezas de una variante en una ubicación, sin tocar el total. */
function ex_sumar(int $vid, int $ubic, int $cantidad): void {
    if (!$cantidad) return;
    $s = q('UPDATE existencias SET cantidad=cantidad+? WHERE variante_id=? AND ubicacion_id=?', [$cantidad, $vid, $ubic]);
    if (!$s->rowCount()) insert('existencias', ['variante_id' => $vid, 'ubicacion_id' => $ubic, 'cantidad' => $cantidad]);
}

/* Mueve existencia de una variante y deja registro en movimientos. Sin ubicación, usa la principal. */
function mover(int $vid, int $cantidad, string $motivo, ?string $ref = null, ?int $uid = null, string $notas = '', ?int $ubic = null): void {
    if (!$cantidad) return;
    $ubic = $ubic ?: ubic_principal();
    q('UPDATE variantes SET existencia=existencia+? WHERE id=?', [$cantidad, $vid]);
    ex_sumar($vid, $ubic, $cantidad);
    insert('movimientos', ['variante_id' => $vid, 'fecha' => ahora(), 'cantidad' => $cantidad, 'motivo' => $motivo, 'ref' => $ref, 'usuario_id' => $uid, 'notas' => $notas ?: null, 'ubicacion_id' => $ubic]);
}

/* Pasa piezas de una ubicación a otra (ej. de la bodega a una feria). El total no cambia. */
function traspasar(int $vid, int $cantidad, int $de, int $a, ?int $uid, string $ref, string $notas = ''): void {
    if ($cantidad <= 0 || $de === $a) return;
    ex_sumar($vid, $de, -$cantidad); ex_sumar($vid, $a, $cantidad);
    insert('movimientos', ['variante_id' => $vid, 'fecha' => ahora(), 'cantidad' => -$cantidad, 'motivo' => 'traspaso', 'ref' => $ref, 'usuario_id' => $uid, 'notas' => $notas ?: null, 'ubicacion_id' => $de]);
    insert('movimientos', ['variante_id' => $vid, 'fecha' => ahora(), 'cantidad' => $cantidad, 'motivo' => 'traspaso', 'ref' => $ref, 'usuario_id' => $uid, 'notas' => $notas ?: null, 'ubicacion_id' => $a]);
}

/* Si el total y la suma por ubicación no cuadran (p. ej. datos viejos), la diferencia se acomoda en la principal. */
function ex_cuadrar(): void {
    $p = ubic_principal();
    foreach (rows('SELECT v.id, v.existencia, COALESCE((SELECT SUM(e.cantidad) FROM existencias e WHERE e.variante_id=v.id),0) s FROM variantes v') as $r)
        if ((int) $r['existencia'] !== (int) $r['s']) ex_sumar((int) $r['id'], $p, (int) $r['existencia'] - (int) $r['s']);
}

/* Existencias por variante: [variante_id => [ubicacion_id => cantidad]] (solo las que no son 0). */
function ex_mapa(): array {
    $m = [];
    foreach (rows('SELECT variante_id, ubicacion_id, cantidad FROM existencias WHERE cantidad<>0') as $r) $m[(int) $r['variante_id']][(int) $r['ubicacion_id']] = (int) $r['cantidad'];
    return $m;
}

/* Variantes en o por debajo de su existencia mínima. */
function faltantes(int $lim = 50): array {
    return rows('SELECT v.id, v.producto_id, p.nombre, v.etiqueta, v.existencia, v.minimo, p.fotos, v.foto FROM variantes v JOIN productos p ON p.id=v.producto_id
        WHERE p.activo=1 AND v.activo=1 AND v.existencia<=v.minimo ORDER BY v.existencia, p.nombre LIMIT ' . $lim);
}

/* Carpeta para fotos subidas desde el panel: <sitio>/subidas/ (ignorada en .gitignore, git pull no la toca). */
function dir_subidas(): string {
    $c = mk_config();
    $dir = !empty($c['dir_subidas']) ? rtrim($c['dir_subidas'], '/') : dirname(__DIR__, 2) . '/subidas';
    if (!is_dir($dir)) @mkdir($dir, 0755, true);
    // Solo imágenes: nada ejecutable dentro de la carpeta de fotos.
    if (is_dir($dir) && !is_file($dir . '/.htaccess'))
        @file_put_contents($dir . '/.htaccess', "Options -Indexes\n<FilesMatch \"\\.(?i:php\\d?|phtml|phar|cgi|pl|py|sh)$\">\n  Require all denied\n</FilesMatch>\n");
    return $dir;
}
