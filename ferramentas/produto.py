# Fotos de produto para Google, Meta e afins: python ferramentas/produto.py . Três medidas por página, fundo liso e a marca de "imagem feita por IA" dentro do arquivo (o Google exige).
# Quando houver foto do boneco de verdade: trocar os arquivos em public/produto e salvar SEM esta marca.
import os
from PIL import Image
XMP = b'<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"/></rdf:RDF></x:xmpmeta>'
QUEM = {'boneco-toy-art-personalizado': 'r-bia-toyart-900', 'boneco-caricatura-personalizado': 'r-bia-caricatura-900', 'boneco-realista-personalizado': 'r-bia-realista-900', 'boneco-pet-personalizado': 'r-pipoca-900',
        'boneco-casal-personalizado': 'r-casal-900', 'boneco-familia-personalizado': 'turma-familia', 'topo-de-bolo-personalizado': 'r-noivos-900', 'boneco-formatura-personalizado': 'r-formanda-900'}
os.makedirs('public/produto', exist_ok=True)
for url, n in QUEM.items():
    f = Image.open(f'public/img/{n}.webp').convert('RGBA')
    for medida, (w, h) in {'1x1': (1200, 1200), '4x3': (1200, 900), '16x9': (1200, 675)}.items():
        e = min(w * .86 / f.width, h * .86 / f.height); q = f.resize((round(f.width * e), round(f.height * e)), Image.LANCZOS)
        t = Image.new('RGB', (w, h), '#F6E3BF'); t.paste(q, ((w - q.width) // 2, (h - q.height) // 2), q)
        t.save(f'public/produto/{url}-{medida}.jpg', quality=84, optimize=True, progressive=True, xmp=XMP)
