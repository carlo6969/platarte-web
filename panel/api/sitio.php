<?php
/* GET: datos públicos para la tienda en línea (contacto, redes, texto "Nosotros") y las ferias/eventos próximos. JSON. */
declare(strict_types=1);
require dirname(__DIR__) . '/inc/db.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=120');
header('X-Robots-Tag: noindex');
$out = ['ok' => true, 'datos' => null, 'eventos' => []];
try {
    if (mk_config()) {
        $d = mk_datos();
        $out['datos'] = array_intersect_key($d, array_flip(['negocio', 'lema', 'telefono', 'correo', 'direccion', 'instagram', 'tiktok', 'facebook', 'whatsapp_canal'])) + ['nosotros' => (string) ajuste('nosotros', '')];
        $l = rows('SELECT id,titulo,lugar,direccion,ciudad,fecha_inicio,fecha_fin,horario,descripcion,foto,mapa_url FROM eventos WHERE visible=1 AND fecha_fin>=? ORDER BY fecha_inicio, id LIMIT 30', [hoy()]);
        foreach ($l as &$e) if ($e['foto'] && str_starts_with($e['foto'], 'sub:')) $e['foto'] = 'subidas/' . substr($e['foto'], 4) . '.webp';
        $out['eventos'] = $l;
    }
} catch (Throwable $e) { /* la web usa sus datos por defecto */ }
echo json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
