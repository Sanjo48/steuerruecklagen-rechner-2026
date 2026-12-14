from pathlib import Path
import hashlib, base64, re

p = Path(__file__).resolve().parent
html = (p / 'index.html').read_text().replace('default-src \'none\'; script-src \'self\'; style-src \'self\'', "default-src 'none'; script-src SCRIPT_HASHES; style-src STYLE_HASH")
def resource(name, tag, marker):
    content = (p / name).read_text()
    if re.search(r'</' + tag, content, re.I):
        raise ValueError('Unexpected closing tag in resource')
    checksum = "'sha256-" + base64.b64encode(hashlib.sha256(content.encode()).digest()).decode() + "'"
    return marker, f'<{tag}>{content}</{tag}>', checksum
css = resource('styles.css', 'style', '<link rel="stylesheet" href="styles.css">')
scripts = [resource(name, 'script', f'<script defer src="{name}"></script>') for name in ('calculator.js', 'app.js')]
html = html.replace('SCRIPT_HASHES', ' '.join(item[2] for item in scripts)).replace('STYLE_HASH', css[2]).replace(css[0], css[1])
for old, _, _ in scripts:
    html = html.replace(old, '')
html = html.replace('</body>', ''.join(item[1] for item in scripts) + '\n</body>')
(p / 'Steuerruecklagen-Rechner-2026.html').write_text(html)
