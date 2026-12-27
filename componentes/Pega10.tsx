'use client';
import { useEffect, useState } from 'react';
import { cupom, recado, useCupom } from '@/lib/guardado';
import { CUPOM } from '@/lib/pagar.mjs';
import { Icone } from './Icone';
/** O bilhete do desconto embaixo dos modelos: fica sempre à mão, sem interromper ninguém. Some depois que a pessoa pega. */
export function Pega10() {
  const tem = useCupom(), [vem, setVem] = useState(false); useEffect(() => setVem(process.env.NEXT_PUBLIC_MEDE === '1'), []);
  return <button type="button" className={`pega10 ${vem && !tem ? 'vem' : ''}`} onClick={() => { cupom.pega(); recado('Pronto. O desconto já entrou no preço.'); }}><Icone n="preco" /><span>{CUPOM}% no primeiro boneco</span><u>Pegar</u></button>;
}
