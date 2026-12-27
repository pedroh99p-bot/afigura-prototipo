import { writeFileSync } from 'node:fs';
import { revalidatePath } from 'next/cache';
import { arquivo, poe, preparaPasta } from '@/lib/midias';
import { dentro } from '@/lib/painel';
import { formulario, mesmoSite, responde } from '@/lib/porta';
import { limpaVideo } from '@/lib/video';

const MEGA = 1024 * 1024;
/** Foto ou vídeo da bancada. A foto já vem reduzida pelo navegador; o vídeo vem inteiro, com a capa junto. */
export async function POST(q: Request) {
  if (!q.headers.get('origin') || !mesmoSite(q) || !await dentro()) return responde({ erro: 'Entre no painel de novo.' }, 403);
  const f = Number(q.headers.get('content-length')) > 62 * MEGA ? null : await formulario(q, 62 * MEGA, 600_000);
  if (!f) return responde({ erro: 'O vídeo passou de 60 MB. Corte um pedaço menor.' }, 413);
  try {
    const foto = f.get('foto'), video = f.get('video'), n = (k: string) => Math.min(8000, Math.max(0, Math.round(Number(f.get(k)) || 0))), nota = f.get('legenda');
    if (!(foto instanceof File) || foto.size > 4 * MEGA) return responde({ erro: 'Não deu para ler essa imagem.' }, 400);
    const jpg = Buffer.from(await foto.arrayBuffer()); if (jpg.readUIntBE(0, 3) !== 0xffd8ff) return responde({ erro: 'Não deu para ler essa imagem.' }, 400);
    let mp4: Buffer | null = null;
    if (video instanceof File) {
      mp4 = Buffer.from(await video.arrayBuffer()); const r = limpaVideo(mp4);
      if (!r.ok) return responde({ erro: r.erro === 'hevc' ? 'Esse vídeo está no formato HEVC, que não abre em todo celular. No iPhone: Ajustes, Câmera, Formatos, Mais compatível. Grave de novo ou mande o vídeo pelo WhatsApp e baixe.' : 'Esse arquivo não é um vídeo MP4 ou MOV.' }, 415);
    }
    const id = crypto.randomUUID(); preparaPasta(); const tj = `${arquivo(id, 'jpg')}.parte`, tm = `${arquivo(id, 'mp4')}.parte`;
    writeFileSync(tj, jpg); if (mp4) writeFileSync(tm, mp4);
    poe({ id, tipo: mp4 ? 'video' : 'foto', legenda: typeof nota === 'string' ? nota.replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, 60) : '', largura: n('l'), altura: n('a') }, { jpg: tj, mp4: mp4 ? tm : undefined });
    revalidatePath('/'); return responde({ id });
  } catch (e) { console.error('[midia]', e instanceof Error ? e.name : 'erro'); return responde({ erro: 'Não deu para guardar. Tente de novo.' }, 500); }
}
