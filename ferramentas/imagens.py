# Gera as imagens leves do site: python ferramentas/imagens.py <originais antigos> <geradas> <public/img>
import sys, json, os
import numpy as np
from PIL import Image
from scipy import ndimage
O, G, S = sys.argv[1:4]
abre = lambda pasta, n: Image.open(f'{pasta}/{n}.png').convert('RGB')
reduz = lambda im, w: im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)

# fotos inteiras
FOTOS = {'familia-foto': (O, '175422'), 'familia-impressa': (G, 'familia-crua'), 'familia-pintada': (G, 'familia-toy'),
         **{n: (G, n) for n in ('bia-foto', 'casal-foto', 'pipoca-foto', 'mao', 'p-modelo', 'p-aprova', 'p-impressao', 'p-pintura', 'p-caixa')}}
for nome, (p, n) in FOTOS.items():
    im = abre(p, n)
    for w in (240, 480, 600, 900, 1200) if nome.startswith('familia') else (240, 480, 900, 1200):
        reduz(im, w).save(f'{S}/{nome}-{w}.webp', quality=76 if w == 240 else 68 if nome in ('bia-foto', 'casal-foto', 'pipoca-foto') else 78 if w < 1200 else 74, method=6)   # fundo de folhas pesa muito: 68 fica igual a olho

# só o rosto e os ombros, para a foto ser lida mesmo pequena no cartão
for nome, (x, y, w) in {'bia-foto': (.225, .055, .56), 'pipoca-foto': (.17, .12, .66)}.items():
    im = abre(G, nome); W, H = im.size; c = im.crop((int(x * W), int(y * H), int((x + w) * W), int(y * H + w * W * 1.25)))
    reduz(c, 480).save(f'{S}/{nome[:-5]}-rosto-480.webp', quality=80, method=6)

def tira_azul(im):
    a = np.asarray(im).astype(float); fundo = np.median(np.concatenate([a[:30].reshape(-1, 3), a[:, :20].reshape(-1, 3), a[:, -20:].reshape(-1, 3)]), 0)
    d = a[..., 2] - np.maximum(a[..., 0], a[..., 1]); cheio = fundo[2] - max(fundo[0], fundo[1])
    alfa = np.clip(1.06 - d / cheio * 1.12, 0, 1); alfa[d < cheio * .06] = 1; alfa = np.clip((alfa - .1) / .86, 0, 1)
    cor = (a - (1 - alfa[..., None]) * fundo) / np.maximum(alfa[..., None], .05)
    cor[..., 2] = np.minimum(cor[..., 2], np.maximum(cor[..., 0], cor[..., 1]))      # tira o reflexo azul da borda
    return Image.fromarray(np.dstack([np.clip(cor, 0, 255), alfa * 255]).astype('uint8'))

def pecas(im, n):
    m = np.asarray(im)[..., 3] > 90; r, q = ndimage.label(m); t = ndimage.sum(m, r, range(1, q + 1))
    ids = sorted(np.argsort(t)[-n:] + 1, key=lambda i: ndimage.center_of_mass(r == i)[1]); out = []
    for i in ids:
        y, x = ndimage.find_objects((r == i).astype(int))[0]; g = 4
        pega = ndimage.binary_dilation(r == i, iterations=3); c = np.asarray(im).copy(); c[~pega, 3] = 0
        out.append(Image.fromarray(c).crop((max(0, x.start - g), max(0, y.start - g), x.stop + g, y.stop)))
    return out

# figuras recortadas, já com a base preta: r-nome-{480,640,900}.webp (a medida é a altura)
med = {}
for nome, n in (('bia-toyart', 'bia-toy'), ('bia-caricatura', 'bia-caricatura'), ('bia-realista', 'bia-realista'), ('pipoca', 'pipoca-toy'), ('casal', 'casal-toy'), ('rita-e-tom', 'rita-e-tom')):
    if not os.path.exists(f'{G}/{n}.png'): print('falta', n); continue
    p = pecas(tira_azul(abre(G, n)), 1)[0]
    for h in (320, 480, 640, 900): q = p.resize((round(p.width * h / p.height), h), Image.LANCZOS); q.save(f'{S}/r-{nome}-{h}.webp', quality=82, method=6)
    med['r-' + nome] = q.size

# elenco sem base, para o montador e para as fileiras
ELENCO = (((G, 'fila-1'), ['t-caua', 't-lu', 't-ze', 't-dandara', 't-rafa'], 820), ((G, 'fila-2'), ['t-noiva', 't-noivo', 't-formanda', 't-vovo', 't-menino'], 820), ((G, 'fila-pets'), ['t-caramelo', 't-laranja', 't-poodle', 't-preto', 't-shih'], 520),
          ((O, '180904'), ['davi', 'bia', 'vo', 'leo'], 820), ((O, '180912'), ['marina', 'caio', 'dalva', 'theo'], 900), ((O, '181040'), ['pipoca', 'mel', 'nina'], 520))
for (p, n), nomes, alto in ELENCO:
    ps = pecas(tira_azul(abre(p, n)), len(nomes)); e = alto / max(x.height for x in ps)
    for nome, x in zip(nomes, ps):
        x = x.resize((round(x.width * e), round(x.height * e)), Image.LANCZOS); x.save(f'{S}/b-{nome}.webp', quality=82, method=6); med[nome] = x.size
        if nome[:2] == 't-': reduz(x, round(x.width * .42)).save(f'{S}/m-{nome[2:]}.webp', quality=80, method=6)
b = pecas(tira_azul(abre(G, 'base')), 1)[0]; b = reduz(b, 1200); b.save(f'{S}/b-base.webp', quality=86, method=6); med['base'] = b.size
b.crop((560, 0, 624, b.height)).save(f'{S}/b-meio.webp', quality=84, method=6)      # fica por baixo das emendas da base
json.dump(med, open('dados/medidas.json', 'w'), separators=(',', ':'))

# empresas: a funcionária com a caixa, a equipe e a caixa aberta (empresa inventada)
med = json.load(open('dados/medidas.json'))
p = pecas(tira_azul(abre(G, 'emp-renata')), 1)[0]
for h in (320, 480, 640, 900): q = p.resize((round(p.width * h / p.height), h), Image.LANCZOS); q.save(f'{S}/r-empresa-{h}.webp', quality=82, method=6)
med['r-empresa'] = q.size
ps = pecas(tira_azul(abre(G, 'emp-equipe')), 4); e = 560 / max(x.height for x in ps)
for i, x in enumerate(ps): x = x.resize((round(x.width * e), round(x.height * e)), Image.LANCZOS); x.save(f'{S}/e-{i}.webp', quality=82, method=6); med[f'e-{i}'] = x.size
im = abre(G, 'emp-caixa')
for w in (480, 900, 1200): reduz(im, w).save(f'{S}/emp-caixa-{w}.webp', quality=78, method=6)
json.dump(med, open('dados/medidas.json', 'w'), separators=(',', ':'))
