// Confere e limpa o vídeo que entra pelo painel, sem programa de fora: lê as caixas do arquivo MP4.
export type Video = { ok: true } | { ok: false; erro: 'tipo' | 'hevc' };
/** Posição das caixas de primeiro nível: [nome, começo, fim]. */
function caixas(b: Buffer) {
  const l: [string, number, number][] = [];
  for (let i = 0; i + 8 <= b.length && l.length < 500;) {
    let t = b.readUInt32BE(i); const nome = b.toString('latin1', i + 4, i + 8);
    if (t === 1 && i + 16 <= b.length) t = Number(b.readBigUInt64BE(i + 8)); else if (t === 0) t = b.length - i;
    if (t < 8) break; l.push([nome, i, Math.min(b.length, i + t)]); i += t;
  }
  return l;
}
/** O iPhone grava no vídeo o lugar exato da filmagem. Zera os números no próprio lugar, sem mudar o tamanho de nada. */
export function limpaVideo(b: Buffer): Video {
  const l = caixas(b), cab = l.filter(([n]) => n !== 'mdat' && n !== 'free' && n !== 'wide');
  if (l[0]?.[0] !== 'ftyp' || !l.some(([n]) => n === 'moov') || !l.some(([n]) => n === 'mdat')) return { ok: false, erro: 'tipo' };
  for (const [, de, ate] of cab) {
    const t = b.toString('latin1', de, ate); if (/hvc1|hev1|dvh1|dvhe/.test(t)) return { ok: false, erro: 'hevc' };
    for (const m of t.matchAll(/[+-]\d{1,2}\.\d{2,}[+-]\d{1,3}\.\d{2,}(?:[+-]\d+(?:\.\d+)?)?/g)) b.write(m[0].replace(/\d/g, '0'), de + m.index, 'latin1');
  }
  return { ok: true };
}
