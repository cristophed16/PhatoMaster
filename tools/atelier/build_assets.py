"""Convierte los renders del Atelier en recursos estáticos optimizados.

Uso: python3 tools/atelier/build_assets.py <carpeta_de_renders> [public/atelier]
Cada obra produce fase1..fase5.webp (480 px, cuadrícula) y detalle.webp (1200 px, solo al ampliar),
más retrato.webp cuando existe un encuadre de retrato. No se generan imágenes en tiempo de uso.
"""
import sys, os
from PIL import Image

SOURCES = {  # id del catálogo -> (plantilla de fase, plantilla de retrato o None)
 # Fases: encuadre «arch» (4:5, cámara 1,3× más alejada, misma base) para que cada obra quepa bajo el arco del nicho.
 'cratera': ('arch/cratera_fase{n}.png', None),
 'cabeza-cicladica': ('arch/cabeza_cicladica_fase{n}.png', None),
 'gato-egipcio': ('arch/gato_fase{n}.png', 'set5/gato_fase5_retrato.png'),
 'david': ('arch/david_fase{n}.png', None),
 'atenea': ('arch/atenea_fase{n}.png', None),
 'atenea-varvakeion': ('arch/atenea_varvakeion_fase{n}.png', None),
 'hercules': ('arch/hercules_fase{n}.png', None),
 'venus-de-milo': ('arch/venus_fase{n}.png', 'set5/venus_fase5_retrato.png'),
 'laocoonte': ('arch/laocoonte_fase{n}.png', None),
 'marco-aurelio': ('arch/marco_aurelio_fase{n}.png', None),
 'socrates': ('arch/socrates_fase{n}.png', None),
 'epicuro': ('arch/epicuro_fase{n}.png', None),
 'sejmet': ('arch/diosa_leona_fase{n}.png', 'set5/diosa_leona_fase5_retrato.png'),
 'pensador-rodin': ('arch/pensador_rodin_fase{n}.png', 'set5/pensador_rodin_fase5_retrato.png'),
 'medusa': ('arch/medusa_fase{n}.png', None),
}

# Vista ampliada (rectangular, sin arco): se conserva el encuadre cercano original de la obra final.
DETAIL = {
 'cratera': 'set3/cratera_fase5.png', 'cabeza-cicladica': 'set3/cabeza_cicladica_fase5.png',
 'gato-egipcio': 'set5/gato_fase5_completa.png', 'david': 'set5/david_fase5.png',
 'atenea': 'set5/atenea_fase5_retrato.png', 'atenea-varvakeion': 'set3/atenea_varvakeion_fase5.png',
 'hercules': 'set3/hercules_fase5.png', 'venus-de-milo': 'set5/venus_fase5_completa.png',
 'laocoonte': 'set5/laocoonte_fase5_retrato.png', 'marco-aurelio': 'set3/marco_aurelio_fase5.png',
 'socrates': 'set5/socrates_fase5.png', 'epicuro': 'set3/epicuro_fase5.png',
 'sejmet': 'set5/diosa_leona_fase5_completa.png',
 'pensador-rodin': 'set5/pensador_rodin_fase5_completa.png', 'medusa': 'set5/medusa_fase5.png',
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
            if n < 5:  # ampliación de la fase actual desde Mi taller
                fit(im, 640, 800).save(os.path.join(d, f'fase{n}-grande.webp'), quality=80, method=6)
            if n == 5:
                det = os.path.join(src, DETAIL.get(sid, ''))
                big = Image.open(det).convert('RGB') if DETAIL.get(sid) and os.path.exists(det) else im
                fit(big, 960, 1200).save(os.path.join(d, 'detalle.webp'), quality=84, method=6)
        if retrato and os.path.exists(os.path.join(src, retrato)):
            fit(Image.open(os.path.join(src, retrato)).convert('RGB'), 960, 1200).save(os.path.join(d, 'retrato.webp'), quality=84, method=6)
        print('ok', sid)

if __name__ == '__main__':
    main(*sys.argv[1:])
