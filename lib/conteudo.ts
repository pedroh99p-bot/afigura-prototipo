export type Conteudo = {
  guia: string; foto?: [string, string]; criar?: string; aviso?: string;
  ficha?: { titulo: string; itens: [string, string][] }; passos?: { titulo: string; itens: [string, string][] };
  extra?: { titulo: string; texto: string; foto?: [string, string] }[]; perguntas?: string[]; fecho?: [string, string];
};
export const CONTEUDO: Record<string, Conteudo> = {
  '/boneco-cabecao-personalizado': {
    guia: 'Cabeça grande, corpinho pequeno e o jeito da pessoa.', foto: ['cabecao-davi', 'Boneco cabeção de homem com óculos redondos, em base de madeira com o nome Davi'], criar: '/criar?estilo=cabecao',
    ficha: { titulo: 'O que vem', itens: [['Feito da sua foto', 'Cabelo, barba, óculos, roupa e expressão.'], ['Pintado à mão', 'Pintura fosca, com marca de pincel.'], ['Base com o nome', 'Um nome ou uma frase curta, de até 24 letras.']] },
    extra: [{ titulo: 'Dá para pôr quase tudo', texto: 'Óculos, barba, boné, a roupa preferida, um instrumento e até o pet junto. Conta no WhatsApp o que não pode faltar.', foto: ['pessoa-e-pet', 'Boneco cabeção de mulher ao lado do gato dela, na mesma base de madeira'] }, { titulo: 'Um presente que ninguém espera', texto: 'Formatura, profissão, aniversário, Dia dos Pais. Se for surpresa, avisa para quando você precisa.' }],
    perguntas: ['É um Funko', 'Que foto', 'Fica igual', 'Posso fazer de presente'],
  },
  '/boneco-realista-personalizado': {
    guia: 'Em pé, a partir de 20 cm, sem contar a base.', foto: ['realista-marina', 'Boneco realista de mulher em pé, com cardigã caramelo, em base de madeira com o nome Marina'], criar: '/criar?estilo=realista',
    extra: [{ titulo: 'Por que 20 cm?', texto: 'O rosto é pintado. Menor que isso, falta espaço para os traços. Quer maior? Pede no WhatsApp e a gente orça.' }],
    ficha: { titulo: 'O que vem', itens: [['Proporção de verdade', 'Em pé, do jeito que a pessoa é.'], ['Rosto pintado à mão', 'Traço por traço, a partir da foto.'], ['Base com o nome', 'Um nome ou uma frase curta, de até 24 letras.']] },
    perguntas: ['Por que o realista', 'Qual a diferença', 'Que foto', 'Fica igual'],
  },
  '/boneco-casal-personalizado': {
    guia: 'Com os dois nomes, ou a data de vocês.', foto: ['casal-bia-e-joao', 'Boneco cabeção de casal de mãos dadas, em base de madeira com os nomes Bia e João'], criar: '/criar?pessoas=2&pets=0',
    extra: [{ titulo: 'Vai casar?', texto: 'O casal também vai para o topo do bolo. Conta a data no WhatsApp para a gente ver se dá tempo.' }, { titulo: 'Não tem foto dos dois juntos?', texto: 'Pode mandar uma de cada. O que importa é o rosto nítido e bem iluminado.' }],
    perguntas: ['Dá para fazer casal', 'A base vem', 'Que foto', 'Posso fazer de presente'],
  },
  '/boneco-familia-personalizado': {
    guia: 'Pai, mãe, filhos, vó e o cachorro.', foto: ['familia-pintada', 'Família em boneco cabeção: homem de barba, mulher, avó de óculos e cachorro, na base Nossa família'], criar: '/criar?pessoas=3&pets=1', aviso: 'Foto de criança só pode ser enviada pelo pai, pela mãe ou pelo responsável.',
    extra: [{ titulo: 'Não tem uma foto com todo mundo?', texto: 'Pode mandar uma de cada. A gente junta a turma na mesma base.', foto: ['familia-impressa', 'A mesma família em boneco, impressa e ainda sem pintura'] }],
    perguntas: ['Dá para fazer casal', 'Dá para colocar meu', 'Que foto', 'O que vocês fazem'], fecho: ['Junta a turma.', 'Manda a foto de todo mundo. A prévia é grátis e você só decide depois de ver.'],
  },
  '/boneco-pet-personalizado': {
    guia: 'Sozinho ou do seu lado.', foto: ['pet-pipoca', 'Boneco de cachorro caramelo sentado, em base de madeira com o nome Pipoca'], criar: '/criar?pessoas=0&pets=1',
    extra: [{ titulo: 'Que foto mandar', texto: 'Manda uma de frente e uma de lado. As manchas ajudam a gente a fazer igual.' }, { titulo: 'Você e ele, juntos', texto: 'Cabe você, a família e até três pets na mesma base.', foto: ['pessoa-e-pet', 'Boneco cabeção de mulher ao lado do gato dela, na mesma base de madeira'] }, { titulo: 'Se ele já partiu, conta pra gente', texto: 'A gente faz com calma.' }],
    perguntas: ['Dá para colocar meu', 'Que foto', 'A base vem', 'A prévia é grátis'], fecho: ['Me manda a foto dessa figura.', 'A prévia é grátis e você só decide depois de ver.'],
  },
  '/como-funciona': {
    guia: 'Você manda a foto, vê a prévia, aprova. O resto é com a gente.', foto: ['pintando', 'Mão pintando o cabelo de um boneco cabeção com um pincel fino'], criar: '/criar',
    passos: { titulo: 'Cada etapa', itens: [['Foto', 'Você manda pelo WhatsApp, a qualquer hora.'], ['Prévia grátis', 'A gente mostra como o boneco vai ficar. Se quiser mudar algo, é só falar.'], ['Impressão', 'Você aprovou e pagou. A peça sai em 3D, camada por camada.'], ['Pintura', 'Cabelo, roupa e rosto, tudo à mão.'], ['Sua casa', 'O boneco vai na caixa da a.figura, com o nome na base.']] },
    ficha: { titulo: 'Que foto mandar', itens: [['Ajuda muito', 'De frente, nítida, com o rosto bem iluminado.'], ['Ajuda mais ainda', 'Uma de lado e uma de corpo inteiro, com a roupa que você quer.'], ['Atrapalha', 'Foto escura, tremida, de longe ou com filtro no rosto.']] },
    perguntas: ['O que é a prévia', 'Posso mandar a foto', 'Fica igual', 'O que vocês fazem'],
  },
};
