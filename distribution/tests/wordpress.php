<?php
// Function-level checks with tiny WordPress stubs; not a native WordPress install.
define('ABSPATH', __DIR__);
define('ULTIWRITE_API_KEY', 'fixture-credential');
function add_action(...$args) {}
function current_user_can($capability) { return $capability === 'manage_options'; }
function check_admin_referer($action) { $GLOBALS['checked_nonce'] = $action; }
function wp_nonce_field($action) { echo '<input name="_wpnonce" value="fixture">'; }
function wp_unslash($value) { return $value; }
function sanitize_text_field($value) { return trim($value); }
function esc_attr($value) { return htmlspecialchars($value, ENT_QUOTES, 'UTF-8'); }
function esc_html($value) { return esc_attr($value); }
function esc_url($value) { return esc_attr($value); }
function wp_json_encode($value, $flags = 0) { return json_encode($value, $flags); }
function submit_button($label) { echo '<button type="submit">' . esc_html($label) . '</button>'; }
class WP_Error {
    public function __construct(private string $code, private string $message) {}
    public function get_error_message() { return $this->message; }
}
function is_wp_error($value) { return $value instanceof WP_Error; }
function wp_remote_request($url, $args) {
    $GLOBALS['last_request'] = [$url, $args];
    return ['status' => 200, 'body' => json_encode($GLOBALS['api_fixture'])];
}
function wp_remote_retrieve_response_code($response) { return $response['status']; }
function wp_remote_retrieve_header($response, $header) { return 'application/json'; }
function wp_remote_retrieve_body($response) { return $response['body']; }

require __DIR__ . '/../adapters/wordpress/ultiwrite.php';
function check($ok,$name){if(!$ok){fwrite(STDERR,"FAIL $name\n");exit(1);}echo "PASS $name\n";}
check(ultiwrite_route('account')['path']==='/me','account route');
check(ultiwrite_route('upload')['method']==='POST','upload is explicit POST');
check(ultiwrite_route('brief','case_123')['path']==='/cases/case_123/brief','brief route');
foreach (['../me','x?tenant=other','https://evil.example'] as $bad){$failed=false;try{ultiwrite_route('brief',$bad);}catch(InvalidArgumentException $e){$failed=true;}check($failed,'hostile id refused');}
check(ultiwrite_safe_url('https://dwsoffshorepartners.com/dashboard')!==null,'canonical link');
foreach(['https://evil.example','http://dwsoffshorepartners.com','https://user:pass@dwsoffshorepartners.com','https://dwsoffshorepartners.com:8443'] as $bad)check(ultiwrite_safe_url($bad)===null,'unsafe URL refused');

function render_page(string $operation, string $identifier, array $fixture): string {
    $_SERVER['REQUEST_METHOD'] = 'POST';
    $_POST = compact('operation', 'identifier');
    $GLOBALS['api_fixture'] = $fixture;
    unset($GLOBALS['last_request'], $GLOBALS['checked_nonce']);
    ob_start();
    ultiwrite_admin_page();
    return ob_get_clean();
}

$first = render_page('cases', '', ['cases' => [['id' => 'case_1']], 'nextCursor' => 'case_1']);
check($GLOBALS['last_request'][0] === 'https://dwsoffshorepartners.com/api/v1/cases?limit=10', 'first page stays at the same API route');
check(str_contains($first, 'name="identifier" value="case_1"') && substr_count($first, 'name="_wpnonce"') === 2, 'next page uses a nonce-protected form');
$last = render_page('cases', 'case_1', ['cases' => [['id' => 'case_2']], 'nextCursor' => null]);
check($GLOBALS['last_request'][0] === 'https://dwsoffshorepartners.com/api/v1/cases?limit=10&cursor=case_1', 'uses the returned cursor for the next page');
check($GLOBALS['last_request'][1]['method'] === 'GET' && $GLOBALS['checked_nonce'] === 'ultiwrite_action', 'pagination remains a protected case read');
check(substr_count($last, 'name="_wpnonce"') === 1, 'null cursor ends pagination');
render_page('cases', 'case_1&limit=20', ['cases' => []]);
check(!isset($GLOBALS['last_request']), 'invalid cursor is refused before network');

$pdf = 'https://dwsoffshorepartners.com/api/reports/report_1/pdf';
$wrong = 'https://external.example/download';
$export = render_page('export', 'report_1', ['downloads' => ['pdf' => $pdf, 'csv' => $wrong], 'apiDownloads' => ['pdf' => 'https://dwsoffshorepartners.com/api/v1/reports/report_1/artifacts/report.pdf']]);
check(str_contains($export, 'href="' . $pdf . '"'), 'renders the entitled website download');
check(!str_contains($export, 'href="' . $wrong . '"') && !str_contains($export, 'href="https://dwsoffshorepartners.com/api/v1/reports/'), 'keeps unrelated and bearer-only artifacts out of browser actions');
echo "WordPress PHP route and admin-form fixtures passed; native host acceptance NOT_RUN\n";
