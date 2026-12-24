# Gera as imagens leves do site a partir de ../originais: python ferramentas/imagens.py <originais> <public/img>
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage
O, S = sys.argv[1], sys.argv[2]
ab = lambda n: Image.open(f'{O}/{n}.png').convert('RGB')

FOTOS = {'175422': 'familia-foto', '175926': 'familia-pintada', '180057': 'familia-impressa', '180132': None, '180139': None,
         '180432': 'casal-bia-e-joao', '180438': 'pet-pipoca', '180646': 'pessoa-e-pet', '180652': 'pintando'}
FOTOS['180132'], FOTOS['180139'] = 'cabecao-davi', 'realista-marina'
for n, nome in FOTOS.items():
    im = ab(n)
    for w in (480, 600, 900, 1200) if nome.startswith('familia') else (480, 900, 1200):
        im.resize((w, round(w * im.height / im.width)), Image.LANCZOS).save(f'{S}/{nome}-{w}.webp', quality=78 if w < 1200 else 74, method=6)

def tira_azul(im):
    a = np.asarray(im).astype(float); fundo = np.median(a[:30].reshape(-1, 3), 0)
    d = a[..., 2] - np.maximum(a[..., 0], a[..., 1]); cheio = fundo[2] - max(fundo[0], fundo[1])
    alfa = np.clip(1.06 - d / cheio * 1.12, 0, 1); alfa[d < cheio * .06] = 1
    cor = (a - (1 - alfa[..., None]) * fundo) / np.maximum(alfa[..., None], .05)
    cor[..., 2] = np.minimum(cor[..., 2], np.maximum(cor[..., 0], cor[..., 1]) * 1.0)      # tira o reflexo azul da borda
    return Image.fromarray(np.dstack([np.clip(cor, 0, 255), alfa * 255]).astype('uint8'))

def pecas(im, n):
    m = np.asarray(im)[..., 3] > 40; r, q = ndimage.label(m); t = ndimage.sum(m, r, range(1, q + 1))
    ids = sorted(np.argsort(t)[-n:] + 1, key=lambda i: ndimage.center_of_mass(r == i)[1]); out = []
    for i in ids:
        y, x = ndimage.find_objects((r == i).astype(int))[0]; g = 4
        pega = ndimage.binary_dilation(r == i, iterations=3); c = np.asarray(im).copy(); c[~pega, 3] = 0
        out.append(Image.fromarray(c).crop((max(0, x.start - g), max(0, y.start - g), x.stop + g, y.stop)))
    return out

med = {}
for n, nomes, alto in (('180904', ['davi', 'bia', 'vo', 'leo'], 820), ('180912', ['marina', 'caio', 'dalva', 'theo'], 900), ('181040', ['pipoca', 'mel', 'nina'], 520)):
    ps = pecas(tira_azul(ab(n)), len(nomes)); e = alto / max(p.height for p in ps)
    for nome, p in zip(nomes, ps):
        p = p.resize((round(p.width * e), round(p.height * e)), Image.LANCZOS); p.save(f'{S}/b-{nome}.webp', quality=82, method=6); med[nome] = p.size
b = pecas(tira_azul(ab('181148')), 1)[0]; b = b.resize((1200, round(1200 * b.height / b.width)), Image.LANCZOS); b.save(f'{S}/b-base.webp', quality=84, method=6); med['base'] = b.size
b.crop((560, 0, 624, 276)).save(f'{S}/b-meio.webp', quality=80, method=6)      # fica por baixo das emendas da base
print(json.dumps(med))
