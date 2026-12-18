<?php
/* ERC website lead handler: enquiry forms and Mariam chat.
   Emails each lead to contact@erc.com.pk and keeps a CSV copy outside the web root. */
header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');

const LEAD_TO   = 'contact@erc.com.pk';
const LEAD_FROM = 'ERC Website <noreply@erc.com.pk>';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo '{"ok":false}'; exit; }
$raw = file_get_contents('php://input', false, null, 0, 40000);
$d = json_decode($raw, true);
if (!is_array($d)) { $d = $_POST; }
if (!empty($d['website'])) { echo '{"ok":true}'; exit; } // honeypot: bots fill it, people never see it

function f($d, $k, $n = 200) {
    $v = isset($d[$k]) ? trim((string)$d[$k]) : '';
    $v = preg_replace('/[\x00-\x09\x0B-\x1F\x7F]/u', ' ', $v);
    return mb_substr($v, 0, $n, 'UTF-8');
}
function oneline($s) { return trim(preg_replace('/\s+/u', ' ', $s)); }

$lead = [
    'source'    => oneline(f($d, 'source', 60)) ?: 'Website',
    'solution'  => oneline(f($d, 'solution', 80) ?: f($d, 'service', 80)),
    'name'      => oneline(f($d, 'name', 120)),
    'phone'     => oneline(f($d, 'phone', 40)),
    'email'     => oneline(f($d, 'email', 160)),
    'city'      => oneline(f($d, 'city', 120)),
    'institute' => oneline(f($d, 'institute', 160)),
    'budget'    => oneline(f($d, 'budget', 120)),
    'need'      => f($d, 'need', 600) ?: f($d, 'message', 2000),
    'page'      => oneline(f($d, 'page', 200)),
    'transcript'=> f($d, 'transcript', 8000),
];
if ($lead['email'] !== '' && !filter_var($lead['email'], FILTER_VALIDATE_EMAIL)) { $lead['email'] = ''; }
if ($lead['name'] === '' || ($lead['phone'] === '' && $lead['email'] === '')) { http_response_code(422); echo '{"ok":false,"error":"missing"}'; exit; }

// storage outside public_html when possible
$base = dirname($_SERVER['DOCUMENT_ROOT']);
$dir = is_writable($base) ? $base . '/erc-leads' : __DIR__ . '/data';
if (!is_dir($dir)) { @mkdir($dir, 0750, true); if ($dir === __DIR__ . '/data') { @file_put_contents($dir . '/.htaccess', "Require all denied\nDeny from all\n"); } }

// simple rate limit: 12 leads per IP per hour
$ip = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? $_SERVER['REMOTE_ADDR'] ?? '';
$rl = $dir . '/rate-' . md5($ip . date('YmdH')) . '.txt';
$n = (int)@file_get_contents($rl);
if ($n >= 12) { http_response_code(429); echo '{"ok":false,"error":"rate"}'; exit; }
@file_put_contents($rl, (string)($n + 1));

$when = (new DateTime('now', new DateTimeZone('Asia/Karachi')))->format('Y-m-d H:i');
$fh = @fopen($dir . '/leads.csv', 'a');
if ($fh) {
    if (flock($fh, LOCK_EX)) {
        if (filesize($dir . '/leads.csv') === 0) { fputcsv($fh, ['time', 'source', 'solution', 'name', 'phone', 'email', 'city', 'institute', 'budget', 'need', 'page']); }
        $row = [$when, $lead['source'], $lead['solution'], $lead['name'], $lead['phone'], $lead['email'], $lead['city'], $lead['institute'], $lead['budget'], $lead['need'], $lead['page']];
        // keep spreadsheet apps from treating a value as a formula
        $row = array_map(function ($v) { return preg_match('/^[=+\-@]/', $v) ? "'" . $v : $v; }, $row);
        fputcsv($fh, $row); flock($fh, LOCK_UN);
    }
    fclose($fh);
}

$subject = 'New ERC enquiry: ' . ($lead['solution'] ?: 'General') . ' · ' . $lead['name'] . ($lead['city'] ? ' (' . $lead['city'] . ')' : '');
$lines = [];
foreach (['source' => 'Source', 'solution' => 'Solution', 'name' => 'Name', 'phone' => 'WhatsApp', 'email' => 'Email', 'city' => 'City', 'institute' => 'Institute', 'budget' => 'Budget', 'need' => 'Need / message', 'page' => 'Page'] as $k => $label) {
    if ($lead[$k] !== '') { $lines[] = $label . ': ' . $lead[$k]; }
}
$wa = preg_replace('/\D+/', '', $lead['phone']);
if ($wa !== '') { if (strpos($wa, '0') === 0) { $wa = '92' . substr($wa, 1); } $lines[] = 'Reply on WhatsApp: https://wa.me/' . $wa; }
$lines[] = 'Received: ' . $when . ' (Karachi time)';
if ($lead['transcript'] !== '') { $lines[] = ''; $lines[] = 'Chat transcript:'; $lines[] = $lead['transcript']; }
$body = implode("\n", $lines);

$headers = "From: " . LEAD_FROM . "\r\n" . "MIME-Version: 1.0\r\n" . "Content-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n";
if ($lead['email'] !== '') { $headers .= 'Reply-To: ' . $lead['email'] . "\r\n"; }
$enc = '=?UTF-8?B?' . base64_encode($subject) . '?=';
$mailed = @mail(LEAD_TO, $enc, $body, $headers, '-fnoreply@erc.com.pk');

echo json_encode(['ok' => true, 'mailed' => (bool)$mailed]);
