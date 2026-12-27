import { situacao } from '@/lib/asaas';
import { aConferir, muda } from '@/lib/crm';
let ultima = 0;
/** Quem pagou o Pix e fechou a página: pergunta ao Asaas, no máximo a cada 2 minutos e sem segurar a tela. */
export async function confereAbertos() {
  if (Date.now() - ultima < 120_000) return;
  ultima = Date.now();
  await Promise.race([Promise.allSettled(aConferir().map(async ({ ref }) => muda(ref, (await situacao(ref)).estado))), new Promise((r) => setTimeout(r, 4000))]);
}
