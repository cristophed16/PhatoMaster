"""Convierte los renders del Atelier en recursos estáticos optimizados.

Uso: python3 tools/atelier/build_assets.py <carpeta_de_renders> [public/atelier]
Cada obra produce fase1..fase5.webp (480 px, cuadrícula) y detalle.webp (1200 px, solo al ampliar),
más retrato.webp cuando existe un encuadre de retrato. No se generan imágenes en tiempo de uso.
"""
import sys, os
from PIL import Image

SOURCES = {  # id del catálogo -> (plantilla de fase, plantilla de retrato o None)
 'cratera': ('set3/cratera_fase{n}.png', None),
 'cabeza-cicladica': ('set3/cabeza_cicladica_fase{n}.png', None),
 'gato-egipcio': ('set2/gato_fase{n}_completa.png', 'set2/gato_fase5_retrato.png'),
 'david': ('final3/david_fase{n}.png', None),
 'atenea': ('set2/atenea_fase{n}_retrato.png', None),
 'atenea-varvakeion': ('set3/atenea_varvakeion_fase{n}.png', None),
 'hercules': ('set3/hercules_fase{n}.png', None),
 'venus-de-milo': ('set2/venus_fase{n}_completa.png', 'set2/venus_fase5_retrato.png'),
 'laocoonte': ('set2/laocoonte_fase{n}_retrato.png', None),
 'marco-aurelio': ('set3/marco_aurelio_fase{n}.png', None),
 'socrates': ('set3/socrates_fase{n}.png', None),
 'epicuro': ('set3/epicuro_fase{n}.png', None),
 'sejmet': ('set3/diosa_leona_fase{n}_completa.png', 'set3/diosa_leona_fase5_retrato.png'),
}

def fit(im, w, h):
    """Recorta al formato 4:5 de la app sin deformar (centro, ligeramente hacia abajo)."""
    r = w / h
    W, H = im.size
    if W / H > r:
        nw = int(H * r); x = (W - nw) // 2; im = im.crop((x, 0, x + nw, H))
    elif W / H < r:
        nh = int(W / r); y = int((H - nh) * 0.6); im = im.crop((0, y, W, y + nh))
    return im.resize((w, h), Image.LANCZOS)

def main(src, out='public/atelier'):
    for sid, (tpl, retrato) in SOURCES.items():
        files = [os.path.join(src, tpl.format(n=n)) for n in range(1, 6)]
        if not all(os.path.exists(f) for f in files):
            print('omitida (faltan fases):', sid); continue
        d = os.path.join(out, sid); os.makedirs(d, exist_ok=True)
        for n, f in enumerate(files, 1):
            im = Image.open(f).convert('RGB')
            fit(im, 480, 600).save(os.path.join(d, f'fase{n}.webp'), quality=80, method=6)
            if n == 5:
                fit(im, 960, 1200).save(os.path.join(d, 'detalle.webp'), quality=84, method=6)
        if retrato and os.path.exists(os.path.join(src, retrato)):
            fit(Image.open(os.path.join(src, retrato)).convert('RGB'), 960, 1200).save(os.path.join(d, 'retrato.webp'), quality=84, method=6)
        print('ok', sid)

if __name__ == '__main__':
    main(*sys.argv[1:])
