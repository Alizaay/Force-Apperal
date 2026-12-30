<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/bootstrap.php';
gtc_require_admin();

$method = gtc_method();

if ($method === 'GET') {
    gtc_ok(gtc_format_home(gtc_home_row()));
}

if ($method !== 'PUT' && $method !== 'PATCH' && $method !== 'POST') {
    gtc_error('Method not allowed.', 405);
}

$input = gtc_input();
$current = gtc_home_row();

$fields = [
    'hero_image',
    'hero_heading',
    'hero_heading_line2',
    'hero_subtext',
    'hero_cta_text',
    'stat1_value',
    'stat1_label',
    'stat2_value',
    'stat2_label',
    'stat3_value',
    'stat3_label',
    'collections_eyebrow',
    'collections_heading',
    'solutions_image_1',
    'solutions_image_2',
    'solutions_image_3',
    'solutions_image_4',
];

$values = [];
foreach ($fields as $field) {
    if (array_key_exists($field, $input)) {
        $values[$field] = gtc_null_if_empty($input[$field]);
    } else {
        $values[$field] = $current[$field] ?? null;
    }
}

$stmt = gtc_db()->prepare(
    'UPDATE home_settings SET
        hero_image = ?,
        hero_heading = ?,
        hero_heading_line2 = ?,
        hero_subtext = ?,
        hero_cta_text = ?,
        stat1_value = ?,
        stat1_label = ?,
        stat2_value = ?,
        stat2_label = ?,
        stat3_value = ?,
        stat3_label = ?,
        collections_eyebrow = ?,
        collections_heading = ?,
        solutions_image_1 = ?,
        solutions_image_2 = ?,
        solutions_image_3 = ?,
        solutions_image_4 = ?
     WHERE id = 1'
);
$stmt->execute([
    $values['hero_image'],
    $values['hero_heading'],
    $values['hero_heading_line2'],
    $values['hero_subtext'],
    $values['hero_cta_text'],
    $values['stat1_value'],
    $values['stat1_label'],
    $values['stat2_value'],
    $values['stat2_label'],
    $values['stat3_value'],
    $values['stat3_label'],
    $values['collections_eyebrow'],
    $values['collections_heading'],
    $values['solutions_image_1'],
    $values['solutions_image_2'],
    $values['solutions_image_3'],
    $values['solutions_image_4'],
]);

gtc_ok(gtc_format_home(gtc_home_row()));
