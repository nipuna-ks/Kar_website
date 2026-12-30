"""Bundle generated public routes and their referenced assets into the Sites Worker."""

from base64 import b64encode
from hashlib import sha256, sha384
from html.parser import HTMLParser
import json
from urllib.parse import urlsplit

from destinations import GOOGLE_HOSTS, KARSTATION_HOSTS, validate_destination, validate_play_listing

from pathlib import Path
R = Path(__file__).resolve().parent.parent
D = R / 'dist'
pages = [item['path'] for item in json.loads((R/'src/routes.json').read_text()) if item['path'] != '/404.html']
account_links = json.loads((R / 'account-links.json').read_text(encoding='utf-8'))
for name in ('login', 'google', 'reset', 'signup', 'signupGoogle'):
    validate_destination(
        account_links[name],
        hosts=GOOGLE_HOSTS | KARSTATION_HOSTS if name == 'google' else KARSTATION_HOSTS,
        label=f'Account destination {name}',
    )

app_stores = json.loads((R / 'app-store-links.json').read_text(encoding='utf-8'))
validate_play_listing(app_stores['googlePlay'])

signup_parts = urlsplit(account_links['signup'])
signup_origin = f'https://{signup_parts.netloc.lower()}' if signup_parts.netloc else ''

entry = json.loads((D / '.vite/manifest.json').read_text(encoding='utf-8'))['index.html']
script_path = '/' + entry['file']
script_hash = b64encode(sha384((D / entry['file']).read_bytes()).digest()).decode('ascii')
BROWSER_POLICY = (
    f"default-src 'none'; script-src 'sha384-{script_hash}'; "
    "style-src 'self'; img-src 'self'; font-src 'self'; "
    "base-uri 'none'; form-action 'none'; object-src 'none'; upgrade-insecure-requests"
)

CONTENT_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.woff2': 'font/woff2',
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
}


class PublicAssets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = set()

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag in {'img', 'script', 'source'}:
            self.add(attrs.get('src'))
            for candidate in attrs.get('srcset', '').split(','):
                parts = candidate.split()
                if parts:
                    self.add(parts[0])
        if tag == 'link' and attrs.get('rel') in {'stylesheet', 'icon', 'preload'}:
            self.add(attrs.get('href'))
        if tag == 'meta' and attrs.get('property') == 'og:image':
            self.add(urlsplit(attrs.get('content', '')).path)

    def add(self, path):
        if path and path.startswith('/assets/'):
            self.paths.add(urlsplit(path).path)


def encode(path, asset=False):
    if path.is_symlink() or not path.resolve().is_relative_to(D.resolve()):
        raise ValueError(f'Public path escapes the generated site: {path}')
    body = path.read_bytes()
    return {
        'type': CONTENT_TYPES[path.suffix],
        'content': b64encode(body).decode('ascii'),
        'etag': f'W/"{sha256(body).hexdigest()}"',
        'asset': asset,
    }


assets = PublicAssets()
assets.add("/assets/frost-grain.png")
assets.add("/assets/country-flags.webp")
assets.add("/assets/karstation-logo.webp")  # Organization logo in structured data.
entries = []
routes = {}


def add(route, path, *, asset=False, aliases=()):
    index = len(entries)
    entries.append(encode(path, asset))
    for key in (route, *aliases):
        if key in routes:
            raise ValueError(f'Duplicate public route: {key}')
        routes[key] = index
    if path.suffix == '.html':
        assets.feed(path.read_text(encoding='utf-8'))


for route in pages:
    path = D / route.lstrip('/')
    if route.endswith('/'):
        add(route, path / 'index.html', aliases=(route.rstrip('/'),) if route != '/' else ())
    else:
        add(route, path, aliases=(route.removesuffix('.html'),) if route.endswith('.html') else ())

for filename in ('robots.txt', 'sitemap.xml'):
    add('/' + filename, D / filename)

error_page = D / '404.html'
assets.feed(error_page.read_text(encoding='utf-8'))
for route in sorted(assets.paths):
    path = D / route.lstrip('/')
    if path.parent != D / 'assets' or path.suffix not in {'.css', '.js', '.webp', '.png', '.woff2'}:
        raise ValueError(f'Unsupported public asset: {route}')
    if path.suffix == '.js' and route != script_path:
        raise ValueError(f'Unexpected public script: {route}')
    if path.suffix in {'.js', '.css'} and b'sourceMappingURL=' in path.read_bytes():
        raise ValueError(f'Source map reference in public asset: {route}')
    add(route, path, asset=True)

country_languages = json.loads((R / 'src/data/country-languages.json').read_text(encoding='utf-8'))
english_main_countries = [country for country, languages in country_languages.items() if languages and languages[0] == 'en']
entrypoint = D / 'server/index.js'
entrypoint.parent.mkdir(exist_ok=True)
entrypoint.write_text(
    f'const browserPolicy = {json.dumps(BROWSER_POLICY)};\n'
    f'const englishMainCountries = new Set({json.dumps(english_main_countries)});\n'
    f'const signupOrigin = {json.dumps(signup_origin)};\n'
    f'const files = {json.dumps(entries, separators=(",", ":"))};\n'
    f'const routes = {json.dumps(list(routes.items()), separators=(",", ":"))};\n'
    'const publicFiles = new Map(routes.map(([route, index]) => [route, files[index]]));\n'
    f'const notFound = {json.dumps(encode(error_page))};\n'
    + (R / 'worker/index.js').read_text(encoding='utf-8'),
    encoding='utf-8',
)
