#!/usr/bin/env python3
"""Build Menu Studio (Business Bay · DXBAI and DXBPI) into self-contained HTML pages.

    python3 build.py                        -> the main studio page (private name, see links.json),
                                               one page per shared menu (the buffet tags that have "share": true
                                               in src/data/studio.json) and a neutral index.html
    python3 build.py --new-link studio      -> new address for the main studio page (the old link stops working)
    python3 build.py --new-link gy-buffet   -> new address for one shared page (menu id)

Only the Python standard library is needed.
"""
import base64, json, os, sys, glob

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
p = lambda *a: os.path.join(SRC, *a)
read = lambda *a: open(p(*a), encoding='utf-8').read()
b64 = lambda path: base64.b64encode(open(path, 'rb').read()).decode()
font = lambda name: b64(p('fonts', name))

LAT = ('U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,'
       'U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD')
LATEXT = ('U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+2020,'
          'U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF')
ARAB = ('U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,'
        'U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC')
ff = lambda fam, data, extra='': (f"@font-face{{font-family:'{fam}';{extra}"
                                   f"src:url(data:font/woff2;base64,{data}) format('woff2');}}\n")


def carot_css():
    """Rio Restaurant & Lounge brand fonts (Carot), embedded only if the files are in src/fonts/carot/."""
    css = ''
    for fn, fam, w in (('CarotDisplay-Light', 'Carot Display', 300), ('CarotSans-Light', 'Carot Sans', 300),
                       ('CarotSans-Regular', 'Carot Sans', 400), ('CarotSans-Medium', 'Carot Sans', 500),
                       ('CarotSans-Bold', 'Carot Sans', 700)):
        f = p('fonts', 'carot', fn + '.woff')
        if os.path.exists(f):
            css += (f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:normal;"
                    f"src:url(data:font/woff;base64,{b64(f)}) format('woff');}}\n")
    return css


def tgy_css():
    """The Gourmet Yard brand fonts (Space Grotesk + IvyPresto Display), embedded if present in src/fonts/tgy/."""
    css = ''
    for fn, fam, w in (('IvyPresto-300', 'IvyPresto', 300), ('IvyPresto-400', 'IvyPresto', 400),
                       ('SpaceGrotesk-300', 'Space Grotesk', 300), ('SpaceGrotesk-400', 'Space Grotesk', 400),
                       ('SpaceGrotesk-500', 'Space Grotesk', 500), ('SpaceGrotesk-600', 'Space Grotesk', 600),
                       ('SpaceGrotesk-700', 'Space Grotesk', 700)):
        f = p('fonts', 'tgy', fn + '.woff')
        if os.path.exists(f):
            css += (f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:normal;"
                    f"src:url(data:font/woff;base64,{b64(f)}) format('woff');}}\n")
    return css


def tag_css():
    """Buffet-tag fonts for The Gourmet Yard (Janna LT Arabic + Schibsted Grotesk), embedded if present in src/fonts/tag/."""
    css = ''
    for fn, fam in (('Janna', 'Janna'), ('Schibsted', 'Schibsted')):
        f = p('fonts', 'tag', fn + '.woff')
        if os.path.exists(f):
            css += (f"@font-face{{font-family:'{fam}';font-weight:400;font-style:normal;"
                    f"src:url(data:font/woff;base64,{b64(f)}) format('woff');}}\n")
    return css


def tco_css():
    """Together & Co. brand fonts (Butler, Montserrat, Bewise), embedded if present in src/fonts/tco/."""
    css = ''
    for fn, fam, w in (('Butler-Bold', 'Butler TCO', 700), ('Montserrat-400', 'Montserrat TCO', 400),
                       ('Montserrat-500', 'Montserrat TCO', 500), ('Montserrat-600', 'Montserrat TCO', 600),
                       ('Montserrat-700', 'Montserrat TCO', 700), ('Bewise', 'Bewise TCO', 400)):
        f = p('fonts', 'tco', fn + '.woff')
        if os.path.exists(f):
            css += (f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:normal;"
                    f"src:url(data:font/woff;base64,{b64(f)}) format('woff');}}\n")
    return css


def tco_assets():
    """Vector icons and stickers of the Together & Co. menus (src/assets/tco/)."""
    icons = json.load(open(p('assets', 'tco', 'icons.json'), encoding='utf-8')) if os.path.exists(p('assets', 'tco', 'icons.json')) else {}
    st = p('assets', 'tco', 'stickers.svg')
    svg = open(st, encoding='utf-8').read() if os.path.exists(st) else ''
    svg = svg.replace('width="216.80" height="154.50"', 'width="100%" height="100%"', 1) if svg else ''
    art = {}
    for f in sorted(glob.glob(p('assets', 'tco', '*.svg'))):
        nm = os.path.splitext(os.path.basename(f))[0]
        if nm != 'stickers':
            art[nm] = open(f, encoding='utf-8').read()
    return {'icons': icons, 'stickers': svg, 'art': art}


def fonts_css():
    css = carot_css() + tgy_css() + tag_css() + tco_css()
    # Readex Pro: headings, prices and Arabic (variable weight)
    for sub, rng in (('arabic', ARAB), ('latin', LAT), ('latin-ext', LATEXT)):
        css += ff('Readex V', font(f'readex-pro-{sub}-wght-normal.woff2'), f'font-weight:160 700;unicode-range:{rng};')
    # Spectral: descriptions and notes
    for w in (400, 500, 700):
        css += ff('Spectral V', font(f'spectral-latin-{w}-normal.woff2'), f'font-weight:{w};unicode-range:{LAT};')
        css += ff('Spectral V', font(f'spectral-latin-ext-{w}-normal.woff2'), f'font-weight:{w};unicode-range:{LATEXT};')
    css += ff('Spectral V', font('spectral-latin-400-italic.woff2'), f'font-weight:400;font-style:italic;unicode-range:{LAT};')
    css += ff('Spectral V', font('spectral-latin-ext-400-italic.woff2'), f'font-weight:400;font-style:italic;unicode-range:{LATEXT};')
    return css


def logo_files():
    """Any PNG / JPG / SVG in src/assets/logos/ named after a hotel id (dxbai, dxbpi) or an outlet id (gy, rio, drip, tc ...)."""
    out = {}
    mime = {'.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml'}
    for f in sorted(glob.glob(p('assets', 'logos', '*'))):
        base, ext = os.path.splitext(os.path.basename(f))
        if ext.lower() in mime:
            out[base.lower()] = f'data:{mime[ext.lower()]};base64,' + b64(f)
    return out


def studio():
    return json.load(open(p('data', 'studio.json'), encoding='utf-8'))


def shared_menus():
    """menu id -> file prefix for the menus that get their own private page."""
    res = {}
    for o in studio()['outlets']:
        for m in o['menus']:
            if m.get('share', m.get('preset') == 'buffet'):
                res[f"{o['id']}-{m['key']}"] = f"buffet-{o['id']}" if m.get('preset') == 'buffet' else f"menu-{o['id']}-{m['key']}"
    return res


def build(standalone=None, share_links=None):
    """standalone: a menu id -> a page with only that menu (no hotel / outlet / menu screens)."""
    head = read('app_head.html').replace('/*FONTS*/', fonts_css())
    data = read('data', 'studio.json')
    pre = 'const STUDIO=' + data + ';\nconst LOGO_FILES=' + json.dumps(logo_files()) + ';\nconst TCO_ASSETS=' + json.dumps(tco_assets()) + ';\n'
    if standalone:
        pre += 'const STANDALONE=' + json.dumps({'menu': standalone}) + ';\n'
        trim = f'for(const k in SEED_MENUS)if(k!=={json.dumps(standalone)})delete SEED_MENUS[k];\n'
    else:
        pre += 'const STANDALONE=null;\nconst SHARE_LINKS=' + json.dumps(share_links or {}) + ';\n'
        trim = ''
    js = pre + '\n'.join([read('seed.js'), trim, read('engine.js'), read('tco_engine.js'), read('buffet_engine.js'), read('sync.js'), read('app.js')])
    return head + '<script>\n' + js + '\n</script>\n</body>\n</html>\n'


LANDING = """<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Business Bay</title>
<style>html,body{height:100%;margin:0}body{display:grid;place-items:center;background:#EDF0F5;color:#0B2B52;font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;text-align:center}
b{display:block;font-size:17px;margin-bottom:6px}</style></head>
<body><div><b>Business Bay</b>Please use the link you were given.</div></body></html>
"""


def links(renew=()):
    """links.json holds the private page names. Delete an entry (or use --new-link) to make a new one;
    the old address then stops working."""
    import secrets
    path = os.path.join(ROOT, 'links.json')
    L = json.load(open(path)) if os.path.exists(path) else {}
    token = lambda: secrets.token_urlsafe(9).replace('_', 'x').replace('-', 'z')
    if 'studio' not in L or 'studio' in renew:
        L['studio'] = 'studio-' + token()
    pages = L.setdefault('pages', {})
    want = shared_menus()
    for mid, prefix in want.items():
        if mid not in pages or mid in renew or not pages[mid].startswith(prefix + '-'):
            pages[mid] = prefix + '-' + token()
    for mid in list(pages):
        if mid not in want:
            del pages[mid]
    json.dump(L, open(path, 'w'), indent=2)
    return L


if __name__ == '__main__':
    args = sys.argv[1:]
    if '--private-links' not in args:   # default: one page, the studio itself is index.html (e.g. GitHub Pages root)
        for f in os.listdir(ROOT):
            if f.endswith('.html') and f.startswith(('studio-', 'buffet-', 'menu-')):
                os.remove(os.path.join(ROOT, f)); print('Removed old page', f)
        lj = os.path.join(ROOT, 'links.json')
        if os.path.exists(lj): os.remove(lj)
        html = build(share_links={})
        open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(html)
        print(f'Studio: index.html ({len(html) / 1e6:.1f} MB)')
        sys.exit(0)
    renew = args[args.index('--new-link') + 1:] if '--new-link' in args else []
    L = links(renew)
    keep = {'index.html', L['studio'] + '.html'} | {v + '.html' for v in L['pages'].values()}
    prefixes = ('studio-', 'buffet-', 'menu-')
    for f in os.listdir(ROOT):   # remove pages whose address was renewed
        if f.endswith('.html') and f not in keep and f.startswith(prefixes):
            os.remove(os.path.join(ROOT, f)); print('Removed old page', f)
    open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(LANDING)
    share = {mid: name + '.html' for mid, name in L['pages'].items()}
    html = build(share_links=share)
    open(os.path.join(ROOT, L['studio'] + '.html'), 'w', encoding='utf-8').write(html)
    print(f"Main studio:   {L['studio']}.html ({len(html) / 1e6:.1f} MB)")
    for mid, name in L['pages'].items():
        hh = build(standalone=mid)
        open(os.path.join(ROOT, name + '.html'), 'w', encoding='utf-8').write(hh)
        print(f'{mid:14s} {name}.html ({len(hh) / 1e6:.1f} MB)')
