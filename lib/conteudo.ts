/** Página curta de propósito: uma frase, ícones com duas ou três palavras, uma foto e três perguntas. */
export type Conteudo = {
  guia: string; preco?: [estilo: string, pessoas: number, pets: number, nota: string]; figura?: [string, string, string]; foto?: [string, string]; criar?: string; icone?: string; aviso?: string; processo?: boolean;
  titulo?: string; itens: [icone: string, texto: string][]; extra?: { titulo: string; texto?: string; foto: [string, string] }; perguntas: string[]; fecho?: string;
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
  '/boneco-familia-personalizado': {
    guia: 'Todo mundo na mesma base.', preco: ['toyart', 3, 0, 'Três pessoas em Toy Art'], foto: ['familia-pintada', 'Família em Toy Art: homem de barba, mulher, avó de óculos e cachorro, na base preta Nossa família'], criar: '/criar?pessoas=3&pets=0', icone: 'familia', aviso: 'Foto de criança, só enviada pelo responsável.',
    itens: [['familia', 'Até 4 pessoas'], ['pet', 'Até 3 pets'], ['foto', 'Uma foto de cada serve'], ['base', 'Nome da família']], extra: { titulo: 'Não tem foto com todos?', texto: 'Manda uma de cada.', foto: ['familia-impressa', 'A mesma família em boneco, impressa em 3D e ainda sem pintura'] }, perguntas: ['junto', 'foto', 'privacidade'], fecho: 'Junta a turma.',
  },
  '/boneco-pet-personalizado': {
    guia: 'A orelha torta, a mancha, a bandana.', preco: ['toyart', 0, 1, 'Um pet em Toy Art'], figura: ['pipoca', 'Cachorro caramelo em Toy Art, de bandana vermelha, em base preta com o nome Pipoca', 'oliva'], criar: '/criar?pessoas=0&pets=1', icone: 'pet',
    itens: [['pet', 'Cão ou gato'], ['pessoapet', 'Sozinho ou com você'], ['foto', 'De frente e de lado'], ['base', 'Nome na base']], extra: { titulo: 'Da foto para a estante', foto: ['pipoca-foto', 'Foto do Pipoca, cachorro caramelo de bandana vermelha, sentado na sala'] }, perguntas: ['junto', 'foto', 'previa'], fecho: 'Manda a foto dessa figura.',
  },
  '/como-funciona': {
    guia: 'Você manda a foto e aprova. O resto é com a gente.', foto: ['p-pintura', 'Mão pintando a jaqueta de uma boneca Toy Art com um pincel fino'], processo: true,
    titulo: 'A foto ideal', itens: [['rosto', 'De frente'], ['foco', 'Nítida'], ['luz', 'Com luz no rosto']], perguntas: ['previa', 'material', 'prazo'],
  },
};
