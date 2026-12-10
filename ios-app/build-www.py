# Baut den Ordner www/ für die iOS-App aus den Web-Dateien im Repo
import os, re, shutil
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
here = os.path.dirname(os.path.abspath(__file__))
www = os.path.join(here, 'www')
shutil.rmtree(www, ignore_errors=True); os.makedirs(www)
s = open(os.path.join(root, 'app.html'), encoding='utf-8').read()
# Web-only Teile entfernen: Hinweis "Zum Home-Bildschirm" und Service Worker
s = re.sub(r'<script>\s*/\* iPhone/iPad: Hinweis.*?</script>\s*', '', s, flags=re.S)
s = re.sub(r'<script>if\(\'serviceWorker\' in navigator\).*?</script>', '', s, flags=re.S)
assert 'sonne-ios-hint' not in s
i = s.rfind('</body>')
s = s[:i] + '<script src="ios.js"></script>\n' + s[i:]
open(os.path.join(www, 'index.html'), 'w', encoding='utf-8').write(s)
for f in ['avv.html', 'gdpdu-01-08-2002.dtd', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'lager.js', 'plus.js', 'service.js', 'team.js']:
    if os.path.exists(os.path.join(root, f)): shutil.copy(os.path.join(root, f), www)
shutil.copytree(os.path.join(root, 'vendor'), os.path.join(www, 'vendor'))
shutil.copy(os.path.join(here, 'ios.js'), www)
print('www ok', len(s))
