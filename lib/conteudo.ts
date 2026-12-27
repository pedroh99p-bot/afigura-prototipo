/** Página curta de propósito: uma frase, ícones com duas ou três palavras, uma foto e três perguntas. */
export type Conteudo = {
  guia: string; preco?: [estilo: string, pessoas: number, pets: number, nota: string]; figura?: [string, string, string]; foto?: [string, string]; criar?: string; icone?: string; aviso?: string; processo?: boolean;
  titulo?: string; itens: [icone: string, texto: string][]; extra?: { titulo: string; texto?: string; foto: [string, string] }; perguntas: string[]; fecho?: string;
  /** Só nas páginas de presente: datas com "peça até", cartões de para quem é, perguntas que só fazem sentido ali e outras ideias. */
  datas?: string[]; cartoes?: boolean; proprias?: { icone: string; p: string; r: string }[]; veja?: string[];
};
const FEITO: [string, string][] = [['impressora', 'Impresso em 3D'], ['pincel', 'Pintado à mão'], ['base', 'Nome na base']];
export const CONTEUDO: Record<string, Conteudo> = {
  '/boneco-toy-art-personalizado': {
    guia: 'Cabeção, corpinho e olho redondo.', preco: ['toyart', 1, 0, 'Uma pessoa'], figura: ['bia-toyart', 'Boneca Toy Art de cabelo cacheado, jaqueta mostarda e câmera no peito, em base preta com o nome Bia', 'tijolo'], criar: '/criar?estilo=toyart', icone: 'toyart',
    itens: [['foto', 'Feito da sua foto'], ...FEITO], extra: { titulo: 'Cabe na mão', foto: ['mao', 'Mão segurando a boneca Toy Art da Bia pela base preta'] }, perguntas: ['tamanho', 'foto', 'funko'],
  },
  '/boneco-caricatura-personalizado': {
    guia: 'O jeito da pessoa, exagerado com carinho.', preco: ['caricatura', 1, 0, 'Uma pessoa'], figura: ['bia-caricatura', 'Boneca em caricatura, sorrindo com uma câmera na mão, em base preta com o nome Bia', 'mostarda'], criar: '/criar?estilo=caricatura', icone: 'caricatura',
    itens: [['rosto', 'O sorriso da pessoa'], ...FEITO], extra: { titulo: 'Tudo começa na foto', foto: ['bia-foto', 'A foto da Bia, com a mesma jaqueta mostarda e a câmera que aparecem na caricatura'] }, perguntas: ['modelos', 'foto', 'igual'],
  },
  '/boneco-realista-personalizado': {
    guia: 'Na proporção de verdade.', preco: ['realista', 1, 0, 'Uma pessoa, com 20 cm'], figura: ['bia-realista', 'Boneca realista em pé, de jaqueta mostarda e calça verde, em base preta com o nome Bia', 'barro'], criar: '/criar?estilo=realista', icone: 'realista',
    itens: [['tamanho', '20 cm ou mais'], ...FEITO], extra: { titulo: 'Da foto para a estante', foto: ['bia-foto', 'A foto da Bia em pé, com a mesma roupa que aparece no boneco realista'] }, perguntas: ['tamanho', 'igual', 'previa'],
  },
  '/boneco-casal-personalizado': {
    guia: 'Com os nomes ou a data de vocês.', preco: ['toyart', 2, 0, 'Os dois em Toy Art'], figura: ['casal', 'Casal de mãos dadas em Toy Art, em base preta com os nomes Lia e Theo', 'mostarda'], criar: '/criar?pessoas=2&pets=0', icone: 'casal',
    itens: [['alianca', 'Vai no topo do bolo'], ['base', 'Nomes ou data'], ['foto', 'Uma foto de cada serve'], ['presente', 'Pronto para presente']], extra: { titulo: 'Da foto para a estante', foto: ['casal-foto', 'Foto do casal no calçadão, com a mesma roupa que aparece no boneco'] }, perguntas: ['junto', 'nome', 'prazo'],
  },
  '/topo-de-bolo-personalizado': {
    guia: 'De véu, terno ou como vocês forem.', preco: ['toyart', 2, 0, 'Os dois em Toy Art'], figura: ['noivos', 'Noiva de buquê e noivo de terno em Toy Art, em base preta com os nomes Ana e Rui', 'tijolo'], criar: '/criar?ocasiao=casamento&pessoas=2&pets=0', icone: 'alianca',
    itens: [['alianca', 'Com a roupa da festa'], ['base', 'Nomes ou data'], ['pet', 'O pet pode ir junto'], ['presente', 'Depois fica na estante']], extra: { titulo: 'Você aprova antes', foto: ['p-aprova', 'Prévia do boneco no celular, esperando a aprovação'] }, perguntas: ['prazo', 'previa', 'junto'], fecho: 'Quando é a festa?',
  },
  '/boneco-formatura-personalizado': {
    guia: 'Com o canudo na mão e o nome na base.', preco: ['toyart', 1, 0, 'Uma pessoa em Toy Art'], figura: ['formanda', 'Formanda de tranças em Toy Art, de beca preta, capelo e canudo, em base preta com o nome Dandara', 'mostarda'], criar: '/criar?ocasiao=formatura&pessoas=1&pets=0', icone: 'capelo',
    itens: [['capelo', 'Beca e capelo'], ['rosto', 'O rosto de quem se formou'], ['base', 'Nome ou curso na base'], ['presente', 'Pronto para presente']], extra: { titulo: 'Pintado à mão', foto: ['p-pintura', 'Mão pintando a jaqueta de uma boneca Toy Art com um pincel fino'] }, perguntas: ['prazo', 'foto', 'nome'], fecho: 'Quem se formou?',
  },
  '/boneco-familia-personalizado': {
    guia: 'Todo mundo na mesma base.', preco: ['toyart', 3, 0, 'Três pessoas em Toy Art'], foto: ['familia-pintada', 'Família em Toy Art: homem de barba, mulher, avó de óculos e cachorro, na base preta Nossa família'], criar: '/criar?pessoas=3&pets=0', icone: 'familia', aviso: 'Foto de criança, só enviada pelo responsável.',
    itens: [['familia', 'Até 4 pessoas'], ['pet', 'Até 3 pets'], ['foto', 'Uma foto de cada serve'], ['base', 'Nome da família']], extra: { titulo: 'Não tem foto com todos?', texto: 'Manda uma de cada.', foto: ['familia-impressa', 'A mesma família em boneco, impressa em 3D e ainda sem pintura'] }, perguntas: ['junto', 'foto', 'privacidade'], fecho: 'Junta a turma.',
  },
  '/boneco-pet-personalizado': {
    guia: 'A orelha torta, a mancha, a bandana.', preco: ['toyart', 0, 1, 'Um pet em Toy Art'], figura: ['pipoca', 'Cachorro caramelo em Toy Art, de bandana vermelha, em base preta com o nome Pipoca', 'oliva'], criar: '/criar?pessoas=0&pets=1', icone: 'pet',
    itens: [['pet', 'Cão ou gato'], ['pessoapet', 'Sozinho ou com você'], ['foto', 'De frente e de lado'], ['base', 'Nome na base']], extra: { titulo: 'Da foto para a estante', foto: ['pipoca-foto', 'Foto do Pipoca, cachorro caramelo de bandana vermelha, sentado na sala'] }, perguntas: ['junto', 'foto', 'previa'], fecho: 'Manda a foto dessa figura.',
  },
  '/presente-personalizado-com-foto': {
    guia: 'A foto de quem você ama vira um boneco com o nome na base.', preco: ['toyart', 1, 0, 'Uma pessoa em Toy Art'], foto: ['p-caixa', 'Mãos tirando da caixa um boneco Toy Art com o nome Bia na base'], icone: 'presente', cartoes: true,
    itens: [['foto', 'Basta uma foto'], ['aprova', 'Você aprova antes'], ['pincel', 'Pintado à mão'], ['base', 'Nome ou data na base']], datas: ['maes', 'namorados', 'pais', 'natal'],
    proprias: [
      { icone: 'presente', p: 'O que dar para quem já tem tudo?', r: 'Uma coisa feita só para a pessoa. O boneco sai da foto dela, com o cabelo, a roupa e o nome na base.' },
      { icone: 'cadeado', p: 'Dá para fazer surpresa?', r: 'Dá. Quem manda a foto e aprova a prévia é você. A pessoa só vê quando receber.' },
      { icone: 'entrega', p: 'Posso mandar direto para a casa da pessoa?', r: 'Pode. Na compra, coloque o endereço de quem vai receber. Entregamos em todo o Brasil.' },
      { icone: 'foto', p: 'Preciso acertar tamanho ou gosto?', r: 'Não. Você só precisa de uma foto nítida, de frente e com luz no rosto.' }],
    perguntas: ['prazo', 'preco'], fecho: 'Quem vai ganhar o seu?',
  },
  '/presente-para-namorado': {
    guia: 'Vocês dois em boneco, com a data em que tudo começou.', preco: ['toyart', 2, 0, 'Os dois em Toy Art'], figura: ['casal', 'Casal de mãos dadas em Toy Art, em base preta com os nomes Lia e Theo', 'tijolo'], criar: '/criar?ocasiao=namorados&pessoas=2&pets=0', icone: 'casal',
    itens: [['casal', 'Os dois na mesma base'], ['base', 'Nomes ou data'], ['pet', 'O pet pode ir junto'], ['aprova', 'Você aprova antes']], datas: ['namorados', 'natal'], extra: { titulo: 'Da foto de vocês para a estante', foto: ['casal-foto', 'Foto do casal no calçadão, com a mesma roupa que aparece no boneco'] },
    proprias: [
      { icone: 'data', p: 'Serve para aniversário de namoro?', r: 'Serve. Na base cabe um nome, uma data ou uma frase de até 24 letras.' },
      { icone: 'pessoa', p: 'Dá para fazer só a pessoa, sem mim?', r: 'Dá. Um boneco sozinho custa menos que o casal, e o preço aparece na hora em que você monta.' },
      { icone: 'foto', p: 'E se a gente não tiver foto junto?', r: 'Não faz falta. Manda uma foto de cada um e a gente coloca os dois na mesma base.' }],
    perguntas: ['prazo', 'previa'], fecho: 'Vocês dois na estante.', veja: ['/presente-de-casamento', '/boneco-casal-personalizado', '/presente-personalizado-com-foto'],
  },
  '/presente-para-mae': {
    guia: 'Ela sozinha, com os filhos ou com o pet que é da família.', preco: ['toyart', 1, 0, 'Uma pessoa em Toy Art'], figura: ['rita-e-tom', 'Mulher loira de óculos e tricô ao lado do gato cinza, em Toy Art, em base preta com os nomes Rita e Tom', 'mostarda'], criar: '/criar?ocasiao=mae&pessoas=1&pets=0', icone: 'presente',
    itens: [['rosto', 'Os óculos, o cabelo, o jeito'], ['familia', 'Com os filhos, se quiser'], ['pet', 'Com o pet também'], ['base', 'Nome ou frase na base']], datas: ['maes', 'natal'],
    proprias: [
      { icone: 'familia', p: 'Dá para colocar os filhos junto?', r: 'Dá. Cabem até 4 pessoas e 3 pets na mesma base, com uma foto de cada um.' },
      { icone: 'foto', p: 'Só tenho foto antiga dela. Serve?', r: 'Serve, se o rosto estiver nítido. Na dúvida, manda no WhatsApp antes de comprar que a gente olha.' },
      { icone: 'oculos', p: 'Serve de presente para avó?', r: 'Serve. Dá para colocar a avó e os netos na mesma base, com o apelido dela na frente.' }],
    perguntas: ['prazo', 'tamanho'], fecho: 'Ela merece uma estante.', veja: ['/presente-para-pai', '/boneco-familia-personalizado', '/presente-personalizado-com-foto'],
  },
  '/presente-para-pai': {
    guia: 'Com a barba, o boné e a roupa que só ele usa.', preco: ['toyart', 1, 0, 'Uma pessoa em Toy Art'], foto: ['familia-pintada', 'Família em Toy Art: pai de barba, mãe, avó de óculos e cachorro, na base preta Nossa família'], criar: '/criar?ocasiao=pai&pessoas=1&pets=0', icone: 'presente',
    itens: [['rosto', 'A barba e o jeito dele'], ['familia', 'Com os filhos, se quiser'], ['uniforme', 'Com a roupa do trabalho'], ['base', 'Nome ou frase na base']], datas: ['pais', 'natal'],
    proprias: [
      { icone: 'presente', p: 'O que dar para o pai que não quer nada?', r: 'Uma coisa que ele não compraria: ele mesmo em boneco, sozinho ou com os filhos na mesma base.' },
      { icone: 'uniforme', p: 'Dá para fazer com a roupa do trabalho?', r: 'Dá. É só mandar uma foto dele com essa roupa. O boneco sai como está na foto.' },
      { icone: 'tamanho', p: 'Cabe na mesa do escritório?', r: 'Cabe. O Toy Art e a caricatura têm 12 cm sem a base. O realista tem 20 cm ou mais.' }],
    perguntas: ['prazo', 'foto'], fecho: 'Ele na estante da sala.', veja: ['/presente-para-mae', '/boneco-realista-personalizado', '/presente-personalizado-com-foto'],
  },
  '/presente-de-casamento': {
    guia: 'O casal com os nomes e os anos juntos na base.', preco: ['toyart', 2, 0, 'Os dois em Toy Art'], figura: ['noivos', 'Noiva de buquê e noivo de terno em Toy Art, em base preta com os nomes Ana e Rui', 'barro'], criar: '/criar?ocasiao=casamento&pessoas=2&pets=0', icone: 'alianca',
    itens: [['alianca', 'Com a roupa da festa'], ['base', 'Nomes e anos'], ['foto', 'Uma foto de cada serve'], ['caixa', 'Vai para o endereço deles']],
    proprias: [
      { icone: 'medalha', p: 'Dá para fazer para bodas de prata ou de ouro?', r: 'Dá. O casal pode ir como está hoje ou como na foto do casamento, com os anos na base.' },
      { icone: 'alianca', p: 'Serve no topo do bolo?', r: 'Serve. O Toy Art tem 12 cm sem a base e fica em pé sozinho. Depois da festa, vai para a estante.' },
      { icone: 'cadeado', p: 'Sou padrinho. Dá para fazer sem eles saberem?', r: 'Dá. Só precisa de uma foto nítida de cada um. Quem aprova a prévia é você.' }],
    perguntas: ['prazo', 'nome'], fecho: 'O presente que fica.', veja: ['/topo-de-bolo-personalizado', '/boneco-casal-personalizado', '/presente-personalizado-com-foto'],
  },
  '/homenagem-pet': {
    guia: 'A orelha, a mancha e o olhar, do jeito que você lembra.', preco: ['toyart', 0, 1, 'Um pet em Toy Art'], figura: ['pipoca-caricatura', 'Cachorro caramelo sentado, de coleira marrom, em base preta', 'oliva'], criar: '/criar?ocasiao=homenagem&pessoas=0&pets=1', icone: 'pet',
    itens: [['foto', 'Uma foto já basta'], ['aprova', 'Você vê antes'], ['pincel', 'Mancha por mancha, à mão'], ['base', 'Nome ou data na base']],
    proprias: [
      { icone: 'foto', p: 'Só tenho fotos antigas do celular. Serve?', r: 'Serve, se der para ver a cara e as manchas. Manda as que tiver no WhatsApp, e a gente diz qual funciona melhor.' },
      { icone: 'pincel', p: 'Dá para fazer a coleira e a mancha certinha?', r: 'Dá. Uma foto de frente e uma de lado ajudam muito. Você confere tudo na prévia, antes de imprimir.' },
      { icone: 'presente', p: 'Posso dar para alguém que perdeu o pet?', r: 'Pode. É só ter uma foto dele. A entrega vai para o endereço que você colocar na compra.' }],
    perguntas: ['prazo', 'nome', 'previa'], fecho: 'Quando você quiser, a gente faz.', veja: ['/boneco-pet-personalizado', '/presente-personalizado-com-foto'],
  },
  '/como-funciona': {
    guia: 'Compra no site, manda a foto no WhatsApp e aprova. O resto é com a gente.', foto: ['p-pintura', 'Mão pintando a jaqueta de uma boneca Toy Art com um pincel fino'], processo: true,
    titulo: 'A foto ideal', itens: [['rosto', 'De frente'], ['foco', 'Nítida'], ['luz', 'Com luz no rosto']], perguntas: ['previa', 'material', 'prazo'],
  },
};
