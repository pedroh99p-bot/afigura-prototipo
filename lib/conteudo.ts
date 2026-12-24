export type Conteudo = {
  guia: string; preco?: [estilo: string, pessoas: number, pets: number, nota: string]; figura?: [string, string, string]; foto?: [string, string]; criar?: string; aviso?: string; processo?: boolean;
  ficha?: { titulo: string; itens: [string, string][] };
  extra?: { titulo: string; texto: string; foto?: [string, string] }[]; perguntas?: string[]; fecho?: [string, string];
};
const base: [string, string] = ['Base preta com o nome', 'Impressa em 3D, com um nome ou uma frase curta em relevo, de até 24 letras.'];
export const CONTEUDO: Record<string, Conteudo> = {
  '/boneco-toy-art-personalizado': {
    guia: 'Cabeção, corpinho pequeno e olho redondo. Um boneco de coleção que só você tem.', preco: ['toyart', 1, 0, 'Uma pessoa, com a base e o nome.'], figura: ['bia-toyart', 'Boneca Toy Art de cabelo cacheado, jaqueta mostarda e câmera no peito, em base preta com o nome Bia', 'tijolo'], criar: '/criar?estilo=toyart',
    ficha: { titulo: 'O que vem', itens: [['Feito da sua foto', 'Cabelo, barba, óculos, roupa e acessório.'], ['Impresso em 3D', 'Em PLA ou PETG de alta qualidade, lixado e pintado à mão.'], base] },
    extra: [{ titulo: 'Cabe na mão, chama atenção na estante', texto: 'Boné, instrumento, uniforme, beca. Conta no WhatsApp o que não pode faltar.', foto: ['mao', 'Mão segurando a boneca Toy Art da Bia pela base preta'] }, { titulo: 'Um presente que ninguém espera', texto: 'Formatura, profissão, aniversário, Dia dos Pais. Se for surpresa, avisa para quando você precisa.' }],
    perguntas: ['É um Funko', 'Que foto', 'De que material', 'Posso fazer de presente'],
  },
  '/boneco-caricatura-personalizado': {
    guia: 'O sorriso, o cabelo e o jeito da pessoa, exagerados com carinho.', preco: ['caricatura', 1, 0, 'Uma pessoa, com a base e o nome.'], figura: ['bia-caricatura', 'Boneca em caricatura, sorrindo com uma câmera na mão, em base preta com o nome Bia', 'mostarda'], criar: '/criar?estilo=caricatura',
    ficha: { titulo: 'O que vem', itens: [['A expressão da pessoa', 'Sorriso, sobrancelha, covinha. O rosto é o que manda.'], ['Impresso em 3D', 'Em PLA ou PETG de alta qualidade, lixado e pintado à mão.'], base] },
    extra: [{ titulo: 'Tudo começa na foto', texto: 'O óculos que nunca sai do rosto, a camisa do time, a câmera no pescoço. É isso que faz todo mundo rir e reconhecer.', foto: ['bia-foto', 'A foto da Bia, com a mesma jaqueta mostarda e a câmera que aparecem na caricatura'] }],
    perguntas: ['Qual a diferença', 'Que foto', 'Fica igual', 'Posso fazer de presente'],
  },
  '/boneco-realista-personalizado': {
    guia: 'Em pé, na proporção de verdade. A partir de 20 cm, sem contar a base.', preco: ['realista', 1, 0, 'Uma pessoa, com 20 cm, a base e o nome.'], figura: ['bia-realista', 'Boneca realista em pé, de jaqueta mostarda e calça verde, em base preta com o nome Bia', 'barro'], criar: '/criar?estilo=realista',
    ficha: { titulo: 'O que vem', itens: [['Proporção de verdade', 'Em pé, do jeito que a pessoa é.'], ['Rosto pintado à mão', 'Traço por traço, a partir da foto.'], base] },
    extra: [{ titulo: 'Da foto para a estante', texto: 'A roupa, o cabelo e o jeito de ficar em pé. Se tiver foto de corpo inteiro, manda.', foto: ['bia-foto', 'A foto da Bia em pé, com a mesma roupa que aparece no boneco realista'] }, { titulo: 'Por que 20 cm?', texto: 'O rosto é pintado. Menor que isso, falta espaço para os traços. Quer maior? Pede no WhatsApp e a gente orça.' }],
    perguntas: ['Por que o realista', 'Qual a diferença', 'Que foto', 'Fica igual'],
  },
  '/boneco-casal-personalizado': {
    guia: 'Os dois juntos, com os nomes ou a data de vocês.', preco: ['toyart', 2, 0, 'Os dois em Toy Art, na mesma base.'], figura: ['casal', 'Casal de mãos dadas em Toy Art, em base preta com os nomes Lia e Theo', 'mostarda'], criar: '/criar?pessoas=2&pets=0',
    extra: [{ titulo: 'Da foto para a estante', texto: 'A roupa, o cabelo e até o buquê. Escolhe a foto de um dia bom.', foto: ['casal-foto', 'Foto do casal no calçadão, com a mesma roupa que aparece no boneco'] }, { titulo: 'Vai casar?', texto: 'O casal também vai para o topo do bolo. Conta a data no WhatsApp para a gente ver se dá tempo.' }, { titulo: 'Não tem foto dos dois juntos?', texto: 'Pode mandar uma de cada. O que importa é o rosto nítido e bem iluminado.' }],
    perguntas: ['Dá para fazer casal', 'A base vem', 'Que foto', 'Posso fazer de presente'],
  },
  '/boneco-familia-personalizado': {
    guia: 'Pai, mãe, filhos, vó e o cachorro. Todo mundo na mesma base.', preco: ['toyart', 3, 0, 'Três pessoas em Toy Art. Cada pet junto, mais R$ 80.'], foto: ['familia-pintada', 'Família em Toy Art: homem de barba, mulher, avó de óculos e cachorro, na base preta Nossa família'], criar: '/criar?pessoas=3&pets=0', aviso: 'Foto de criança só pode ser enviada pelo pai, pela mãe ou pelo responsável.',
    extra: [{ titulo: 'Não tem uma foto com todo mundo?', texto: 'Pode mandar uma de cada. A gente junta a turma na mesma base.', foto: ['familia-impressa', 'A mesma família em boneco, impressa em 3D e ainda sem pintura'] }],
    perguntas: ['Dá para fazer casal', 'Dá para colocar meu', 'Que foto', 'O que vocês fazem'], fecho: ['Junta a turma.', 'Manda a foto de todo mundo e recebe o valor e o prazo na conversa.'],
  },
  '/boneco-pet-personalizado': {
    guia: 'A orelha torta, a mancha no peito, a bandana. Sozinho ou do seu lado.', preco: ['toyart', 0, 1, 'Um pet em Toy Art, com a base e o nome.'], figura: ['pipoca', 'Cachorro caramelo em Toy Art, de bandana vermelha, em base preta com o nome Pipoca', 'oliva'], criar: '/criar?pessoas=0&pets=1',
    extra: [{ titulo: 'Que foto mandar', texto: 'Uma de frente e uma de lado. As manchas ajudam a gente a fazer igual.', foto: ['pipoca-foto', 'Foto do Pipoca, cachorro caramelo de bandana vermelha, sentado na sala'] }, { titulo: 'Você e ele, juntos', texto: 'Cabe você, a família e até três pets na mesma base.' }, { titulo: 'Se ele já partiu, conta pra gente', texto: 'A gente faz com calma.' }],
    perguntas: ['Dá para colocar meu', 'Que foto', 'A base vem', 'Eu vejo como'], fecho: ['Me manda a foto dessa figura.', 'A gente responde com o valor e o prazo na conversa.'],
  },
  '/como-funciona': {
    guia: 'Você manda a foto e aprova. Modelar, imprimir, pintar e embalar é com a gente.', foto: ['p-pintura', 'Mão pintando a jaqueta de uma boneca Toy Art com um pincel fino'], criar: '/criar', processo: true,
    ficha: { titulo: 'Que foto mandar', itens: [['Ajuda muito', 'De frente, nítida, com o rosto bem iluminado.'], ['Ajuda mais ainda', 'Uma de lado e uma de corpo inteiro, com a roupa que você quer.'], ['Atrapalha', 'Foto escura, tremida, de longe ou com filtro no rosto.']] },
    perguntas: ['Eu vejo como', 'Posso pedir ajuste', 'De que material', 'O que vocês fazem'],
  },
};
