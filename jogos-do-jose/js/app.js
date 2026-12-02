// Jogos e Passatempos — navegação, menus, Treino do Dia, progresso e definições.
import {
  el, limpar, dados, guardar, registarJogo, diasSeguidos, hojeISO, dataPorExtenso, fraseFinal, festa, som, calar,
  geradorSemente, vozDisponivel, aviso, marcar, modoLeve, aparelhoFraco, falarLongo, baralhar,
  pessoas, mudarNome, trocarPessoa, novaPessoa, apagarPessoa, CLUBES, temVozDePortugal,
} from './util.js';
import { novasMedalhas, MEDALHAS } from './medalhas.js';
import { graficoLinha } from './grafico.js';

const NOME_JOGO = 'Jogos e Passatempos';
const NIVEIS = [
  null,
  { nome: 'Tranquilo', icone: '🌱' },
  { nome: 'Normal', icone: '🌿' },
  { nome: 'Desafio', icone: '🌳' },
  { nome: 'Mestre', icone: '🏆' },
];

// Temas da Cultura Geral: entram as perguntas dessa categoria (cat) e as que têm o tema em «t».
const TEMAS_QUIZ = [
  { id: 'leiria', nome: 'Leiria', cat: 'Leiria', icone: '🌲' },
  { id: 'centro', nome: 'Zona Centro', cat: 'Zona Centro', icone: '🏞️' },
  { id: 'norte', nome: 'Norte de Portugal', cat: 'Norte de Portugal', icone: '🌄' },
  { id: 'espanha', nome: 'Espanha', cat: 'Espanha', icone: '💃' },
  { id: 'ue', nome: 'União Europeia', cat: 'União Europeia', icone: '⭐' },
  { id: 'europa', nome: 'Europa', cat: 'Europa', icone: '🏰' },
  { id: 'eua', nome: 'Estados Unidos', cat: 'Estados Unidos', icone: '🗽' },
  { id: 'carros', nome: 'Carros', cat: 'Carros', icone: '🚗' },
  { id: 'artesanato', nome: 'Artesanato português', cat: 'Artesanato português', icone: '🏺' },
  { id: 'marcas', nome: 'Marcas portuguesas', cat: 'Marcas portuguesas', icone: '🏷️' },
  { id: 'futebol', nome: 'Futebol', cat: 'Futebol', icone: '⚽' },
  { id: 'sporting', nome: 'Sporting', icone: '🦁' },
  { id: 'benfica', nome: 'Benfica', icone: '🦅' },
  { id: 'fcporto', nome: 'FC Porto', icone: '🐉' },
  { id: 'ciclismo', nome: 'Ciclismo', icone: '🚴' },
  { id: 'portugal', nome: 'Portugal', cat: 'Portugal', icone: '🏛️' },
  { id: 'geografia', nome: 'Geografia', cat: 'Geografia', icone: '🌍' },
  { id: 'historia', nome: 'História', cat: 'História', icone: '📜' },
  { id: 'natureza', nome: 'Natureza e animais', cat: 'Natureza e animais', icone: '🐾' },
  { id: 'ciencia', nome: 'Ciência e corpo humano', cat: 'Ciência e corpo humano', icone: '🔬' },
  { id: 'desporto', nome: 'Desporto', cat: 'Desporto', icone: '⚽' },
  { id: 'musica', nome: 'Música, cinema e TV', cat: 'Música, cinema e TV', icone: '🎬' },
  { id: 'cozinha', nome: 'Cozinha e sabores', cat: 'Cozinha e sabores', icone: '🍲' },
  { id: 'comidas', nome: 'Comidas do mundo', cat: 'Comidas do mundo', icone: '🍜' },
  { id: 'lingua', nome: 'Língua portuguesa', cat: 'Língua portuguesa', icone: '📝' },
  { id: 'ingles', nome: 'Inglês básico', cat: 'Inglês básico', icone: '💂' },
  { id: 'tradicoes', nome: 'Tradições e costumes', cat: 'Tradições e costumes', icone: '🎉' },
  { id: 'natal', nome: 'Natal', cat: 'Natal', icone: '🎄' },
  { id: 'arte', nome: 'Arte e literatura', cat: 'Arte e literatura', icone: '🎨' },
];

const cerebro = nome => () => import('./jogos/cerebro.js').then(m => m[nome]);
const palavras = nome => () => import('./jogos/palavras.js').then(m => m[nome]);
const cartas = nome => () => import('./jogos/cartas.js').then(m => m[nome]);
const fotos = nome => () => import('./jogos/fotos.js').then(m => m[nome]);
const desenhos = nome => () => import('./jogos/desenhos.js').then(m => m[nome]);
const treinoJ = nome => () => import('./jogos/treino.js').then(m => m[nome]);
const desafios = nome => () => import('./jogos/desafios.js').then(m => m[nome]);
const tabuleiro = nome => () => import('./jogos/tabuleiro.js').then(m => m[nome]);
const batalha = nome => () => import('./jogos/batalha.js').then(m => m[nome]);
const acao = nome => () => import('./jogos/acao.js').then(m => m[nome]);
const logica = nome => () => import('./jogos/logica.js').then(m => m[nome]);

const JOGOS = {
  memfotos: {
    seccao: 'fotos', nome: 'Memória de Fotografias', icone: '📸', cor: '#2e7d32', tema: true,
    desc: 'Pares de fotografias: Sporting, Benfica, FC Porto, cidades, monumentos e muito mais.',
    ajuda: 'Escolha um tema e quantas fotografias quer. Depois vire duas cartas de cada vez e encontre os pares.',
    niveis: ['4 pares.', '6 pares.', '8 pares.', '15 pares.'],
    carregar: fotos('memoriaFotos'),
  },
  quizfotos: {
    seccao: 'fotos', nome: 'Que Fotografia É?', icone: '📷', cor: '#00796b', tema: true,
    desc: 'Veja a fotografia e diga o que é.',
    ajuda: 'Aparece uma fotografia: escolha o nome certo.',
    niveis: ['3 opções.', '4 opções.', '4 opções.', '5 opções do mesmo tema.'],
    carregar: fotos('quizFotos'),
  },
  puzzle: {
    seccao: 'fotos', nome: 'Puzzle de Fotografias', icone: '🖼️', cor: '#558b2f',
    desc: 'Troque as peças e descubra a fotografia.',
    ajuda: 'Toque numa peça e depois noutra para as trocar de lugar. As peças no sítio certo ficam com um contorno verde.',
    niveis: ['4 peças grandes.', '9 peças.', '16 peças.', '25 peças.'],
    carregar: fotos('puzzle'),
  },
  paciencia: {
    seccao: 'cartas', grupo: 'cartas', nome: 'Paciência', icone: '🃏', cor: '#1a7f45',
    desc: 'O clássico das cartas. Todos os jogos têm solução!',
    ajuda: 'Toque numa carta e ela vai sozinha para o melhor sítio. Também pode arrastá-la. Pode desfazer sempre que quiser.',
    niveis: ['Todas as cartas à vista. Tira-se 1 carta de cada vez.', 'A paciência de sempre. Tira-se 1 carta de cada vez.', 'Tiram-se 3 cartas de cada vez, como antigamente.', 'Tiram-se 3 cartas e não há ajudas nem «Desfazer».'],
    carregar: () => import('./jogos/paciencia.js').then(m => m.paciencia),
  },
  domino: {
    seccao: 'cartas', grupo: 'cartas', nome: 'Dominó', icone: '🎲', cor: '#5d4037',
    desenho: () => import('./jogos/domino.js').then(m => m.pedraSVG([6, 6], false)),
    desc: 'O dominó de sempre, contra o computador.',
    ajuda: 'Toque numa pedra que brilha para a jogar. Se não tiver pedra, compre ao monte. Ganha quem ficar primeiro sem pedras!',
    niveis: ['O computador joga ao acaso e há sugestões.', 'O computador joga as pedras mais pesadas.', 'O computador pensa e tenta fechar o jogo.', 'O computador pensa mais e não há sugestões.'],
    carregar: () => import('./jogos/domino.js').then(m => m.domino),
  },
  memoria: {
    seccao: 'cartas', grupo: 'cartas', nome: 'Jogo da Memória', icone: '🎴', cor: '#1d5fd1',
    desc: 'Vire as cartas e encontre os pares iguais.',
    ajuda: 'Vire duas cartas de cada vez. Se forem iguais, ficam viradas. Se não, voltam a esconder-se — tente lembrar-se de onde estavam!',
    niveis: ['6 pares de cartas.', '8 pares de cartas.', '10 pares de cartas.', '12 pares de cartas.'],
    carregar: cartas('memoria'),
  },
  maiormenor: {
    seccao: 'cartas', grupo: 'cartas', nome: 'Maior ou Menor', icone: '🔼', cor: '#c2337a',
    desc: 'Adivinhe se a próxima carta é maior ou menor.',
    ajuda: 'Veja a carta e diga se a próxima vai ser maior ou menor. Se sair igual, ganha na mesma.',
    niveis: ['8 cartas.', '10 cartas.', '12 cartas.', '15 cartas.'],
    carregar: cartas('maiorMenor'),
  },
  relampago: {
    seccao: 'cabeca', grupo: 'rapido', nome: 'Contas Relâmpago', icone: '⚡', cor: '#e8590c',
    desc: '20 contas seguidas contra o relógio. Bata o seu recorde!',
    ajuda: 'Escreva o resultado no teclado: quando estiver certo, passa sozinho para a conta seguinte. O relógio pode parar com «Pausa».',
    niveis: ['Somas e subtrações até 10.', 'Até 20 e tabuadas do 2 ao 5.', 'Até 50, tabuadas e divisões.', 'Até 100, tabuadas até 12 e divisões.'],
    carregar: treinoJ('relampago'),
  },
  cores: {
    seccao: 'cabeca', grupo: 'rapido', nome: 'Cores Trocadas', icone: '🎨', cor: '#c2337a',
    desc: 'Diga a cor da tinta, não a palavra. Mais difícil do que parece!',
    ajuda: 'Aparece o nome de uma cor pintado com outra cor. Toque na cor da TINTA, sem ler a palavra.',
    niveis: ['4 cores, muitas vezes iguais à palavra.', '4 cores, quase sempre trocadas.', '6 cores, quase nunca iguais à palavra.', '6 cores, sempre trocadas.'],
    carregar: treinoJ('cores'),
  },
  palavras: {
    seccao: 'cabeca', grupo: 'rapido', nome: 'Memória de Palavras', icone: '📝', cor: '#1d5fd1',
    desc: 'Decore uma lista de palavras e depois encontre-as.',
    ajuda: 'Tem alguns segundos para decorar as palavras. Depois toque nas que viu, no meio de outras.',
    niveis: ['6 palavras, com desenhos.', '9 palavras.', '12 palavras.', '15 palavras.'],
    carregar: treinoJ('palavras'),
  },
  leitura: {
    seccao: 'cabeca', grupo: 'rapido', nome: 'Leitura em Voz Alta', icone: '📖', cor: '#7c2d12',
    desc: 'Camões, Pessoa, Florbela, Eça, cantigas e trava-línguas para ler em voz alta.',
    ajuda: 'Leia o texto em voz alta, com calma. O relógio mede o tempo e mostra quantas palavras leu por minuto.',
    niveis: ['Textos curtos e provérbios.', 'Poemas de tamanho médio.', 'Poemas e prosa mais longos.', 'Os textos mais longos e difíceis.'],
    carregar: treinoJ('leitura'),
  },
  contas: {
    seccao: 'cabeca', grupo: 'numeros', nome: 'Contas de Cabeça', icone: '➕', cor: '#e8590c',
    desc: 'Somas, subtrações e tabuadas com o teclado grande.',
    ajuda: 'Faça a conta de cabeça e escreva o resultado no teclado. Depois carregue em OK.',
    niveis: ['Somas e subtrações até 20.', 'Contas até 100 e tabuadas fáceis.', 'Tabuadas e divisões.', 'Centenas, multiplicações e divisões maiores.'],
    carregar: cerebro('contas'),
  },
  quiz: {
    seccao: 'cabeca', grupo: 'saber', nome: 'Cultura Geral', icone: '🌍', cor: '#1d5fd1',
    desc: 'De tudo um pouco ou por tema: Leiria, Espanha, Europa, clubes, ciclismo e muito mais.',
    ajuda: 'Escolha a resposta certa. Se errar, pode tentar outra vez. No fim de cada pergunta há uma curiosidade.',
    niveis: ['Perguntas fáceis, com 3 opções.', 'Perguntas do dia a dia, com 4 opções.', 'Perguntas para quem sabe muito!', 'Perguntas de mestre!'],
    carregar: cerebro('quiz'),
  },
  sopa: {
    seccao: 'cabeca', grupo: 'palavras', nome: 'Sopa de Letras', icone: '🔤', cor: '#6d3fd0',
    desc: 'Encontre as palavras escondidas na grelha.',
    ajuda: 'Toque na primeira letra da palavra e depois na última. Também pode arrastar o dedo por cima das letras.',
    niveis: ['Grelha pequena, palavras na horizontal e na vertical.', 'Grelha média, também na diagonal.', 'Grelha grande, nas duas diagonais.', 'Grelha maior e palavras também de trás para a frente.'],
    carregar: palavras('sopa'),
  },
  proverbios: {
    seccao: 'cabeca', grupo: 'saber', nome: 'Provérbios', icone: '💬', cor: '#b45309',
    desc: 'Complete os ditados populares portugueses.',
    ajuda: 'Leia o início do provérbio e escolha como acaba. Algumas opções são para rir!',
    niveis: ['Os provérbios mais conhecidos.', 'Provérbios do dia a dia.', 'Provérbios de quem sabe muito.', 'Provérbios raros, de mestre.'],
    carregar: cerebro('proverbios'),
  },
  adivinhas: {
    seccao: 'cabeca', grupo: 'saber', nome: 'Adivinhas', icone: '🤔', cor: '#0e7490',
    desc: 'O que é, o que é? Adivinhas para puxar pela cabeça.',
    ajuda: 'Leia a adivinha com calma e escolha a resposta.',
    niveis: ['Adivinhas fáceis.', 'Adivinhas médias.', 'Adivinhas com rasteira!', 'Adivinhas de mestre.'],
    carregar: cerebro('adivinhas'),
  },
  intruso: {
    seccao: 'cabeca', grupo: 'palavras', nome: 'Qual é o Intruso?', icone: '🕵️', cor: '#be123c',
    desc: 'Descubra o que não pertence ao grupo.',
    ajuda: 'Há quatro coisas e uma delas não tem nada a ver com as outras. Qual é?',
    niveis: ['Intrusos fáceis de ver.', 'É preciso pensar um bocadinho.', 'Intrusos bem escondidos.', 'Intrusos muito bem escondidos.'],
    carregar: cerebro('intruso'),
  },
  sequencias: {
    seccao: 'cabeca', grupo: 'numeros', nome: 'Sequências', icone: '🔢', cor: '#4d7c0f',
    desc: 'Que número vem a seguir?',
    ajuda: 'Descubra a regra da sequência e escolha o número que vem a seguir.',
    niveis: ['Saltos pequenos (de 1, 2, 5, 10…).', 'Saltos maiores e números a dobrar.', 'Sequências com truque.', 'Quadrados, somas e saltos que dobram.'],
    carregar: cerebro('sequencias'),
  },
  ordem: {
    seccao: 'cabeca', grupo: 'memoria', nome: 'Pôr por Ordem', icone: '🔢', cor: '#00796b',
    desc: 'Números, meses, tamanhos, preços e datas da História: arrume tudo.',
    ajuda: 'Toque nos cartões pela ordem certa: primeiro o 1.º, depois o 2.º, e assim por diante. Se se enganar, tente outra vez — não há pressa.',
    niveis: ['4 cartões: números, tamanhos, dias e dinheiro.', '4 ou 5 cartões: meses, horas, contas e História.', '5 ou 6 cartões, um pouco mais parecidos.', '8 rondas das mais difíceis.'],
    carregar: desafios('ordem'),
  },
  anagramas: {
    seccao: 'cabeca', grupo: 'palavras', nome: 'Palavra Baralhada', icone: '🔀', cor: '#7c2d12',
    desc: 'Ponha as letras pela ordem certa.',
    ajuda: 'Toque nas letras pela ordem certa para formar a palavra. Há uma pista para ajudar.',
    niveis: ['Palavras de 4 e 5 letras.', 'Palavras de 6 e 7 letras.', 'Palavras de 8 e 9 letras.', 'Palavras de 10 letras ou mais.'],
    carregar: palavras('anagramas'),
  },
  relogio: {
    seccao: 'cabeca', grupo: 'numeros', nome: 'Que Horas São?', icone: '🕒', cor: '#334155',
    desc: 'Leia as horas no relógio de ponteiros.',
    ajuda: 'O ponteiro pequeno (preto) marca as horas e o grande (laranja) marca os minutos.',
    niveis: ['Horas certas e meias horas.', 'Também os quartos de hora.', 'De 5 em 5 minutos.', 'Minutos de 5 em 5, com opções muito parecidas.'],
    carregar: cerebro('relogio'),
  },
  mercado: {
    seccao: 'cabeca', grupo: 'numeros', nome: 'Contas do Mercado', icone: '🛒', cor: '#15803d',
    desc: 'Trocos e compras em euros.',
    ajuda: 'Faça as contas das compras e escolha o valor certo.',
    niveis: ['Trocos com euros redondos.', 'Cêntimos e várias unidades.', 'Duas compras de uma vez.', 'Várias unidades, cêntimos e notas maiores.'],
    carregar: cerebro('mercado'),
  },
  lembrar: {
    seccao: 'cabeca', grupo: 'memoria', nome: 'Lembra-se?', icone: '👀', cor: '#1d5fd1',
    desc: 'Decore as figuras e depois encontre-as.',
    ajuda: 'Olhe para as figuras durante alguns segundos. Depois escolha as que viu.',
    niveis: ['3 figuras para decorar.', '4 figuras para decorar.', '5 figuras para decorar.', '6 figuras para decorar.'],
    carregar: palavras('lembrar'),
  },
  siga: {
    seccao: 'cabeca', grupo: 'memoria', nome: 'Siga a Sequência', icone: '🚦', cor: '#6d3fd0',
    desc: 'Luzes e música: repita a sequência, que vai crescendo.',
    ajuda: 'Os botões acendem-se um a um, com música. Depois toque neles pela mesma ordem. Sempre que acerta, a sequência ganha mais uma luz. Tem 3 tentativas e pode pedir para ver outra vez.',
    niveis: ['4 botões, devagar, até 6 luzes.', '4 botões, até 8 luzes.', '6 botões, até 9 luzes.', '6 botões, mais depressa, até 11 luzes.'],
    carregar: desafios('siga'),
  },
  oquee: {
    seccao: 'cabeca', grupo: 'memoria', nome: 'O Que É Isto?', icone: '🎨', cor: '#2e7d32',
    desc: 'Centenas de desenhos divertidos para adivinhar.',
    ajuda: 'Olhe para o desenho e escolha o nome certo.',
    niveis: ['3 opções bem diferentes.', '3 opções parecidas.', '4 opções parecidas.', '5 opções muito parecidas.'],
    carregar: desenhos('oQueE'),
  },
  diferente: {
    seccao: 'cabeca', grupo: 'memoria', nome: 'Encontre o Diferente', icone: '🔍', cor: '#00796b',
    desc: 'Há uma figura diferente das outras. Qual é?',
    ajuda: 'Todas as figuras são iguais menos uma. Toque na diferente.',
    niveis: ['9 figuras.', '16 figuras.', '25 figuras muito parecidas.', '36 figuras quase iguais.'],
    carregar: desenhos('diferente'),
  },
  contar: {
    seccao: 'cabeca', grupo: 'numeros', nome: 'Quantos São?', icone: '🍎', cor: '#c2337a',
    desc: 'Conte as figuras com atenção.',
    ajuda: 'Conte só as figuras que a pergunta pede. Com calma, sem pressa!',
    niveis: ['Poucas figuras.', 'Mais figuras e mais misturadas.', 'Muitas figuras!', 'Muitíssimas figuras e mais distrações!'],
    carregar: cerebro('contar'),
  },
  galo: {
    seccao: 'cartas', grupo: 'tabuleiro', nome: 'Jogo do Galo', icone: '⭕', cor: '#00796b',
    desc: 'O clássico dos ✖ e ⭕, contra o computador, à melhor de 3.',
    ajuda: 'Toque numa casa vazia para pôr um ✖ e faça três seguidos antes do computador.',
    niveis: ['O computador joga ao acaso.', 'O computador ganha ou bloqueia quando pode.', 'O computador quase não erra.', 'O computador não erra: o melhor que se consegue é empatar!'],
    carregar: tabuleiro('galo'),
  },
  quatro: {
    seccao: 'cartas', grupo: 'tabuleiro', nome: '4 em Linha', icone: '🔴', cor: '#1d5fd1',
    desc: 'Deixe cair as peças e junte 4 seguidas antes do computador.',
    ajuda: 'Toque numa coluna para deixar cair a sua peça vermelha. Ganha quem juntar primeiro 4 seguidas, em qualquer direção.',
    niveis: ['O computador joga ao acaso, mas às vezes trava-o.', 'O computador ganha ou bloqueia sempre que pode.', 'O computador pensa 3 jogadas à frente.', 'O computador pensa 5 jogadas à frente.'],
    carregar: tabuleiro('quatroEmLinha'),
  },
  damas: {
    seccao: 'cartas', grupo: 'tabuleiro', nome: 'Damas', icone: '👑', cor: '#5d4037',
    desc: 'As damas de sempre, contra o computador, com regras simples.',
    ajuda: 'Toque numa peça branca e depois na casa de destino. Comer é obrigatório, e quem chega ao fundo do tabuleiro ganha uma dama.',
    niveis: ['O computador faz jogadas ao acaso.', 'O computador come sempre que pode e protege as peças.', 'O computador pensa 3 jogadas à frente.', 'O computador pensa 5 jogadas à frente.'],
    carregar: tabuleiro('damas'),
  },
  batalha: {
    seccao: 'cartas', grupo: 'tabuleiro', nome: 'Batalha Naval', icone: '🚢', cor: '#1b5e9e',
    desc: 'Descubra e afunde os barcos escondidos do computador antes que ele afunde os seus.',
    ajuda: 'Toque numa casa do mar do computador para disparar. Quem acerta, volta a disparar. Os barcos nunca se tocam: quando um vai ao fundo, as casas à volta ficam marcadas como água.',
    niveis: ['Mar pequeno (6×6) com 3 barcos. O computador dispara ao acaso.', 'Mar 8×8 com 4 barcos. Quando acerta, o computador procura à volta.', 'Mar 8×8 com 5 barcos. O computador procura com método.', 'Mar 10×10 com 5 barcos, como no jogo clássico. O computador calcula onde é mais provável estarem os barcos.'],
    carregar: batalha('batalhaNaval'),
  },
  forca: {
    seccao: 'cabeca', grupo: 'palavras', nome: 'Jogo da Forca', icone: '🌼', cor: '#c2337a',
    desc: 'Descubra a palavra escondida, letra a letra, antes de a flor ficar sem pétalas.',
    ajuda: 'Toque nas letras: as certas aparecem na palavra e cada letra errada faz cair uma pétala da flor.',
    niveis: ['Palavras de 4 ou 5 letras, com a primeira letra à vista.', 'Palavras de 6 ou 7 letras.', 'Palavras de 8 ou 9 letras.', 'Palavras de 10 letras ou mais, menos pétalas e sem pista.'],
    carregar: logica('forca'),
  },
  cruzadas: {
    seccao: 'cabeca', grupo: 'palavras', nome: 'Palavras Cruzadas', icone: '✏️', cor: '#1a7f45',
    desc: 'Descubra as palavras pelas pistas. Cada grelha é nova!',
    ajuda: 'Toque numa casa ou numa pista e escreva a palavra com as letras do ecrã. Cada palavra certa fica verde.',
    niveis: ['5 palavras curtas, pistas muito fáceis e a primeira letra já escrita.', '6 palavras até 7 letras, pistas fáceis.', '8 palavras até 9 letras, pistas médias.', '10 a 12 palavras até 11 letras, pistas difíceis e sem ajuda.'],
    carregar: () => import('./jogos/cruzadas.js').then(m => m.cruzadas),
  },
  frutas: {
    seccao: 'simples', nome: 'Frutas em Linha', icone: '🍉', cor: '#c2337a',
    desc: 'Troque frutas vizinhas e junte 3 ou mais iguais em linha. Um jogo calmo, sem pressa.',
    ajuda: 'Toque numa fruta e depois numa vizinha para as trocar. 3 ou mais iguais em linha desaparecem e dão pontos.',
    niveis: ['Grelha 6×6 com 4 frutas e 20 jogadas.', 'Grelha 7×7 com 5 frutas e 20 jogadas.', 'Grelha 8×8 com 6 frutas e 18 jogadas.', 'Grelha 8×8 com 7 frutas e só 15 jogadas.'],
    carregar: acao('frutas'),
  },
  tenis: {
    seccao: 'simples', nome: 'Ténis de Mesa', icone: '🏓', cor: '#1a7f45',
    desc: 'Devolva a bola com a sua raquete e ganhe ao computador. A bola é lenta e pode fazer pausa.',
    ajuda: 'Arraste o dedo na mesa ou use os botões ◀ ▶ para mexer a raquete laranja. Ganha quem fizer 5 pontos primeiro.',
    niveis: ['Bola muito lenta e raquete larga.', 'Bola um pouco mais rápida e computador mais atento.', 'Bola mais rápida e raquete mais estreita.', 'Bola rápida, raquete estreita e computador muito atento.'],
    carregar: acao('tenis'),
  },
  cobra: {
    seccao: 'simples', nome: 'Cobra', icone: '🐍', cor: '#558b2f',
    desc: 'Leve a cobra até às maçãs e veja-a crescer, sem tocar na própria cauda.',
    ajuda: 'Use as setas ou deslize o dedo na grelha. Cada maçã faz a cobra crescer.',
    niveis: ['Muito devagar e sem paredes (atravessa para o outro lado).', 'Mais rápida e com paredes.', 'Ainda mais rápida, com paredes.', 'Rápida, grelha maior e com paredes.'],
    carregar: acao('cobra'),
  },
  blocos: {
    seccao: 'simples', nome: 'Arrumar Peças', icone: '📦', cor: '#8a5a2b',
    desc: 'Arrume as peças de madeira que descem devagar e complete linhas, sem pressas.',
    ajuda: 'Mova e rode as peças que descem com ◀ ▶ e ↻ Rodar, e encha linhas de ponta a ponta para as fazer desaparecer.',
    niveis: ['Muito devagar, peças pequenas e caixa estreita. Faça 8 linhas.', 'Devagar, já com peças de 4 quadrados. Faça 12 linhas.', 'Um pouco mais rápido, com mais peças de 4. Faça 16 linhas.', 'Mais rápido, com peças de 5 quadrados e sem sombra. Faça 20 linhas.'],
    carregar: () => import('./jogos/blocos.js').then(m => m.blocos),
  },
  sudoku: {
    seccao: 'cabeca', grupo: 'numeros', nome: 'Sudoku', icone: '🔢', cor: '#6d3fd0',
    desc: 'O clássico dos números, do 4×4 ao 9×9. Cada grelha é nova e tem uma só solução.',
    ajuda: 'Toque numa casa vazia e depois num número. Em cada linha, coluna e bloco, nenhum número se repete.',
    niveis: ['Grelha 4×4, com os números de 1 a 4.', 'Grelha 6×6, com blocos de 2×3.', 'Grelha 9×9 com muitos números dados.', 'Grelha 9×9 com poucos números dados.'],
    carregar: logica('sudoku'),
  },
};

const SECCOES = {
  fotos: { titulo: 'Fotografias de Portugal', icone: '📷', sub: 'Jogos com fotografias verdadeiras: Sporting, Benfica, FC Porto, ciclismo, cidades, monumentos, natureza, viagens e muito mais.' },
  cartas: { titulo: 'Cartas e Tabuleiro', icone: '🃏', sub: 'Escolha um jogo. Pode jogar ao seu ritmo, sem pressas.' },
  simples: { titulo: 'Jogos Simples', icone: '🎮', sub: 'Jogos fáceis de aprender, para passar um bom bocado. Todos têm pausa e 4 níveis.' },
  cabeca: { titulo: 'Treino do Cérebro', icone: '💡', sub: 'Exercícios rápidos com recorde, perguntas, contas, palavras e memória. Todos têm 4 níveis, do Tranquilo ao Mestre.' },
};

// Grupos do Treino do Dia: um exercício de cada grupo.
const GRUPOS_TREINO = [
  ['relampago', 'contas', 'sequencias', 'mercado', 'ordem'],
  ['quiz', 'proverbios', 'adivinhas', 'leitura'],
  ['sopa', 'anagramas', 'intruso', 'palavras'],
  ['cores', 'lembrar', 'contar', 'relogio', 'oquee', 'diferente', 'quizfotos', 'siga'],
];

/* ---------- Infraestrutura de ecrãs ---------- */
const app = document.getElementById('app');

// Sinal «Há mais em baixo»: aparece quando parte do ecrã fica abaixo do fundo e desaparece ao chegar ao fim.
const maisAbaixo = el('button', {
  class: 'mais-abaixo', type: 'button', hidden: true, 'aria-label': 'Há mais em baixo. Toque para descer.',
  onclick: () => window.scrollBy({ top: Math.round(window.innerHeight * 0.6), behavior: 'smooth' }),
}, el('span', { class: 'seta', 'aria-hidden': 'true' }, '⬇'), ' Há mais em baixo');
document.body.append(maisAbaixo);
let pedidoMais = 0;
function verMaisAbaixo() {
  if (pedidoMais) return;
  pedidoMais = requestAnimationFrame(() => {
    pedidoMais = 0;
    const H = window.innerHeight;
    const fundo = app.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(app).paddingBottom) || 0);
    // Painéis presos em baixo (ex.: pista e teclado das palavras cruzadas): o sinal fica por cima deles.
    const painel = app.querySelector('.cruz-painel');
    const q = painel ? painel.getBoundingClientRect() : null;
    const base = q && q.height && q.bottom >= H - 2 ? H - q.top : 0;
    maisAbaixo.style.bottom = base ? `${Math.round(base + 10)}px` : '';
    maisAbaixo.hidden = !(fundo > H + 16);
    // Num jogo que não cabe no ecrã (ecrã baixo), aperta margens e tamanhos uma vez, para os botões ficarem à vista.
    if (fundo > H + 16 && window.pageYOffset < 10 && !app.classList.contains('apertado') && app.querySelector('.ronda')) {
      app.classList.add('apertado');
      verMaisAbaixo();
    }
  });
}
window.addEventListener('scroll', verMaisAbaixo, { passive: true });
window.addEventListener('resize', verMaisAbaixo);
if (window.MutationObserver) new MutationObserver(verMaisAbaixo).observe(app, { childList: true, subtree: true });
const topoTitulo = document.getElementById('topo-titulo');
const btnVoltar = document.getElementById('btn-voltar');
const topoEstrelas = document.getElementById('topo-estrelas');
let limpeza = null;
let paiAtual = null;

function aplicarDefinicoes() {
  document.documentElement.classList.remove('letra-0', 'letra-1', 'letra-2');
  document.documentElement.classList.add(`letra-${dados.def.letra}`);
  document.documentElement.classList.toggle('leve', modoLeve());
  // Cores do clube do coração nas costas das cartas (se a pessoa escolheu um).
  const clube = CLUBES.find(c => c[0] && c[0] === dados.def.clube);
  const raiz = document.documentElement.style;
  if (clube) { raiz.setProperty('--costas1', clube[2]); raiz.setProperty('--costas2', clube[3]); } else { raiz.removeProperty('--costas1'); raiz.removeProperty('--costas2'); }
}
function atualizarEstrelas() {
  topoEstrelas.textContent = `⭐ ${dados.estrelas}`;
}

function ecra(titulo, pai) {
  if (typeof limpeza === 'function') { try { limpeza(); } catch { /* ignora */ } }
  limpeza = null;
  calar();
  limparEfeitos();
  app.classList.remove('ecra-cheio', 'apertado');
  limpar(app);
  topoTitulo.textContent = titulo;
  document.title = titulo === NOME_JOGO ? titulo : `${titulo} · ${NOME_JOGO}`;
  paiAtual = pai;
  btnVoltar.hidden = !pai;
  atualizarEstrelas();
  window.scrollTo(0, 0);
  return app;
}

function limparEfeitos() {
  document.querySelectorAll('.festa').forEach(f => f.remove());
  const m = document.getElementById('mensagem');
  if (m) m.hidden = true;
}

btnVoltar.addEventListener('click', () => { if (paiAtual) ir(paiAtual); });

function ir(rota) {
  if (location.hash === rota) router();
  else location.hash = rota;
}

/* ---------- Início ---------- */
function saudacao() {
  const h = new Date().getHours();
  return h < 6 ? 'Boa noite' : h < 13 ? 'Bom dia' : h < 20 ? 'Boa tarde' : 'Boa noite';
}

// Boas-vindas (só da primeira vez): o nome é opcional e fica apenas neste aparelho.
function cartaoBoasVindas() {
  if (dados.boasVindas) return null;
  const campo = el('input', { class: 'campo-nome', type: 'text', maxlength: 20, placeholder: 'O seu nome (opcional)', autocomplete: 'given-name', 'aria-label': 'O seu nome' });
  const fechar = () => { dados.boasVindas = true; guardar(); router(); };
  const gravar = () => { mudarNome(campo.value.trim()); fechar(); };
  campo.addEventListener('keydown', e => { if (e.key === 'Enter') gravar(); });
  return el('div', { class: 'painel boas-vindas' },
    el('h3', {}, '👋 Boas-vindas!'),
    el('p', {}, 'Como gosta que lhe chamemos? Não é preciso conta nem palavra-passe: o nome fica só neste aparelho.'),
    el('div', { class: 'linha-nome' }, campo, el('button', { class: 'btn verde', type: 'button', onclick: gravar }, 'Guardar')),
    el('button', { class: 'btn-texto', type: 'button', onclick: fechar }, 'Agora não'));
}

// Aviso de atualização: aparece uma só vez a cada pessoa que já jogava (quem começa agora não o vê).
const AVISO_ATUALIZACAO = '2026-11-20';
function avisoAtualizacao() {
  if (dados.avisoVisto === AVISO_ATUALIZACAO) return null;
  const jaJogava = dados.estrelas > 0 || Object.keys(dados.jogos || {}).length > 0 || (dados.dias || []).length > 0;
  dados.avisoVisto = AVISO_ATUALIZACAO;
  guardar();
  if (!jaJogava) return null;
  const cartao = el('div', { class: 'painel boas-vindas novidades', role: 'status' },
    el('h3', {}, '🎉 O jogo tem novidades!'),
    el('p', {}, 'O José Carlos esteve a trabalhar e melhorou muito o jogo: há jogos novos (Sudoku, Palavras Cruzadas, Jogo do Galo, 4 em Linha, Damas, Forca e uma secção de Jogos Simples), mais perguntas, temas novos e o nível 🏆 Mestre.'),
    el('p', {}, 'Nos próximos tempos ainda se vão apertar os últimos parafusos para ficar tudo pronto e ainda melhor. Se alguma coisa demorar um pouco, tenha só um bocadinho de paciência.'),
    el('p', {}, 'O seu progresso continua todo guardado. Esperamos que goste!'),
    el('button', { class: 'btn verde', type: 'button', onclick: () => cartao.remove() }, '👍 Vamos jogar!'));
  return cartao;
}

// Quando há mais do que uma pessoa neste aparelho: quem está a jogar e como trocar.
function quemJoga() {
  if (pessoas.lista.length < 2) return null;
  return el('button', { class: 'quem-joga', type: 'button', onclick: () => ir('#/pessoas') },
    `👤 A jogar: ${dados.nome || 'sem nome'}`, el('span', {}, ' · trocar'));
}

function ecraPessoas() {
  const a = ecra('Quem vai jogar?', '#/');
  const campo = el('input', { class: 'campo-nome', type: 'text', maxlength: 20, placeholder: 'Nome', 'aria-label': 'Nome da pessoa' });
  const juntar = () => { const n = campo.value.trim(); if (!n) { campo.focus(); return; } novaPessoa(n); };
  campo.addEventListener('keydown', e => { if (e.key === 'Enter') juntar(); });
  const lista = el('div', { class: 'lista-pessoas' }, pessoas.lista.map((p, i) => {
    const eu = p.id === pessoas.atual;
    const nome = p.nome || `Pessoa ${i + 1}`;
    const apagar = eu ? null : el('button', { class: 'btn-texto', type: 'button' }, 'Apagar');
    if (apagar) {
      apagar.addEventListener('click', () => {
        if (!apagar.dataset.confirmar) { apagar.dataset.confirmar = '1'; apagar.textContent = 'Toque outra vez para apagar'; return; }
        apagarPessoa(p.id); ecraPessoas();
      });
    }
    return el('div', { class: `pessoa${eu ? ' atual' : ''}` },
      el('button', { class: `btn grande${eu ? ' claro' : ''}`, type: 'button', onclick: () => (eu ? ir('#/') : trocarPessoa(p.id)) }, `👤 ${nome}`, eu ? el('small', {}, ' · a jogar agora') : null),
      apagar);
  }));
  a.append(
    el('h2', { class: 'titulo-seccao' }, '👥 Quem vai jogar?'),
    el('p', { class: 'sub' }, 'Cada pessoa tem as suas estrelas, medalhas e recordes neste aparelho. Não há contas nem palavras-passe.'),
    lista,
    el('div', { class: 'painel' },
      el('h3', {}, '➕ Juntar outra pessoa'),
      el('div', { class: 'linha-nome' }, campo, el('button', { class: 'btn verde', type: 'button', onclick: juntar }, 'Juntar'))));
}

function inicio() {
  const a = ecra(NOME_JOGO, null);
  const feito = dados.treinos.includes(hojeISO());
  const seguidos = diasSeguidos();
  const frase = el('p', {}, '…');
  a.append(
    el('div', { class: 'saudacao' },
      el('h2', {}, `${saudacao()}${dados.nome ? `, ${dados.nome}` : ''}! 👋`),
      el('p', {}, `${dataPorExtenso()}. Vamos treinar o cérebro a brincar?`),
      quemJoga()),
    avisoAtualizacao() || '',
    cartaoBoasVindas() || '',
    el('div', { class: 'resumo' },
      el('div', { class: 'resumo-item' }, el('div', { class: 'icone' }, '⭐'), el('div', {}, el('b', {}, dados.estrelas), el('span', {}, dados.estrelas === 1 ? 'estrela ganha' : 'estrelas ganhas'))),
      el('div', { class: 'resumo-item' }, el('div', { class: 'icone' }, '🔥'), el('div', {}, el('b', {}, seguidos), el('span', {}, seguidos === 1 ? 'dia seguido' : 'dias seguidos'))),
      el('div', { class: 'resumo-item' }, el('div', { class: 'icone' }, feito ? '✅' : '☀️'), el('div', {}, el('b', {}, feito ? 'Feito!' : 'Por fazer'), el('span', {}, 'treino de hoje')))),
    el('div', { class: 'menu-principal' },
      botaoMenu('laranja destaque', '☀️', 'Treino do Dia', feito ? 'Já está feito! Pode repetir se quiser.' : '4 exercícios rápidos, diferentes todos os dias.', '#/treino', feito ? '✅' : null),
      botaoMenu('azul', '🎯', 'Teste do Cérebro', ultimoTeste() ? `Da última vez: ${ultimoTeste().idade} anos. Consegue melhorar?` : 'Que idade tem o seu cérebro? 3 exercícios rápidos.', '#/teste'),
      botaoMenu('verde', '🃏', 'Cartas e Tabuleiro', 'Paciência, dominó, jogo do galo, 4 em linha, damas, batalha naval e mais.', '#/cartas'),
      botaoMenu('laranja', '🎮', 'Jogos Simples', 'Frutas em linha, ténis de mesa, cobra e arrumar peças.', '#/simples'),
      botaoMenu('foto', '📷', 'Fotografias de Portugal', 'Memória, puzzles e adivinhas com fotografias.', '#/fotos'),
      botaoMenu('azul', '💡', 'Treino do Cérebro', 'Cultura geral, palavras cruzadas, sudoku, sopa de letras, contas, leitura…', '#/cabeca'),
      botaoMenu('laranja', '📚', 'Para Ler e Rir', 'Anedotas, fábulas, contos, poemas e clássicos portugueses.', '#/ler'),
      botaoMenu('roxo', '🏅', 'O Meu Progresso', 'Calendário, medalhas, recordes e gráficos.', '#/progresso'),
      botaoMenu('claro', '⚙️', 'Definições', 'Nome, tamanho da letra, sons, voz e quem joga.', '#/definicoes')),
    el('div', { class: 'frase-dia' }, el('small', {}, 'Provérbio do dia'), frase),
  );
  import('./dados/conteudos.js').then(({ PROVERBIOS }) => {
    const r = geradorSemente(hojeISO());
    const p = PROVERBIOS[Math.floor(r() * PROVERBIOS.length)];
    frase.textContent = `«${p.inicio} ${p.certa}.»`;
  }).catch(() => { frase.textContent = '«Devagar se vai ao longe.»'; });
}

function botaoMenu(cor, icone, titulo, texto, rota, extra) {
  return el('button', { class: `botao-menu ${cor}`, type: 'button', onclick: () => ir(rota) },
    el('div', { class: 'icone', 'aria-hidden': 'true' }, icone),
    el('div', {}, el('b', {}, titulo), el('span', {}, texto)),
    extra ? el('div', { class: 'feito', 'aria-hidden': 'true' }, extra) : null);
}

/* ---------- Ícone de um jogo (texto ou desenho) ---------- */
function iconeJogo(j, classe, estilo) {
  const caixa = el('div', { class: `${classe}${j.desenho ? ' com-desenho' : ''}`, style: estilo, 'aria-hidden': 'true' }, j.desenho ? '' : j.icone);
  if (j.desenho) j.desenho().then(n => caixa.append(n)).catch(() => { caixa.textContent = j.icone; });
  return caixa;
}

/* ---------- Secções ---------- */
function seccao(id) {
  const s = SECCOES[id];
  const a = ecra(s.titulo, '#/');
  a.append(el('h2', { class: 'titulo-seccao' }, `${s.icone} ${s.titulo}`), el('p', { class: 'sub' }, s.sub));
  // Cada jogo aparece num só grupo (sem repetições), por ordem: rápidos, saber, palavras, números, memória.
  const grupos = id === 'cabeca' ? [['rapido', '⏱️ Treino rápido, com recorde'], ['saber', '💬 Perguntas e saber'], ['palavras', '🔤 Palavras'],
    ['numeros', '🔢 Números e contas'], ['memoria', '👀 Memória e atenção']]
    : id === 'cartas' ? [['cartas', '🃏 Cartas e dominó'], ['tabuleiro', '⭕ Jogos de tabuleiro']] : [[undefined, null]];
  for (const [grupo, tituloGrupo] of grupos) {
  if (tituloGrupo) a.append(el('h3', { class: 'titulo-grupo' }, tituloGrupo));
  const grelha = el('div', { class: 'grelha-jogos' });
  for (const [jid, j] of Object.entries(JOGOS)) {
    if (j.seccao !== id || j.grupo !== grupo) continue;
    const reg = dados.jogos[jid];
    const melhor = reg ? Math.max(0, ...Object.values(reg.melhor || {})) : 0;
    grelha.append(el('button', { class: 'ficha-jogo', type: 'button', style: { '--cor': j.cor }, onclick: () => ir(`#/jogo/${jid}`) },
      iconeJogo(j, 'icone', { background: j.cor }),
      el('div', {},
        el('b', {}, j.nome),
        el('span', {}, j.desc),
        reg ? el('div', { class: 'estrelas-jogo' }, `${'★'.repeat(melhor)}${'☆'.repeat(3 - melhor)} · jogado ${reg.vezes} ${reg.vezes === 1 ? 'vez' : 'vezes'}`) : null)));
    grelha.lastChild.style.setProperty('--cor', j.cor);
  }
  a.append(grelha);
  }
}

/* ---------- Escolha de nível ---------- */
function escolherNivel(jid, cab = {}) {
  const j = JOGOS[jid];
  if (!j) { ir('#/'); return; }
  const a = ecra(cab.titulo || j.nome, cab.voltar || `#/${j.seccao}`);
  const reg = dados.jogos[jid];
  const ultimo = reg ? reg.ultimoNivel : null;
  a.append(
    el('div', { class: 'cabeca-jogo' },
      cab.icone ? el('div', { class: 'icone-grande', 'aria-hidden': 'true' }, cab.icone) : iconeJogo(j, 'icone-grande'),
      el('h2', {}, cab.titulo || j.nome),
      el('p', {}, cab.ajuda || j.ajuda)),
    el('div', { class: 'niveis' },
      [1, 2, 3, 4].map(n => {
        const estrelas = (reg && reg.melhor && reg.melhor[n]) || 0;
        return el('button', { class: `nivel-btn n${n}`, type: 'button', onclick: () => ir(`#/jogo/${jid}/${n}`) },
          el('div', { class: 'icone', 'aria-hidden': 'true' }, NIVEIS[n].icone),
          el('div', {},
            el('b', {}, `${NIVEIS[n].nome}`),
            el('span', {}, j.niveis[n - 1]),
            estrelas ? el('div', { class: 'estrelas-jogo' }, '★'.repeat(estrelas) + '☆'.repeat(3 - estrelas)) : null),
          ultimo === n ? el('div', { class: 'ultimo' }, 'Último jogado') : null);
      })),
    el('p', { class: 'nota' }, 'Nenhum nível é difícil de mais: pode sempre tentar outra vez.'),
  );
}

/* ---------- Cultura Geral: primeiro as fichas («De tudo um pouco» e os temas), depois o nível ---------- */
function escolherTemaQuiz() {
  const j = JOGOS.quiz;
  const a = ecra(j.nome, `#/${j.seccao}`);
  const feitos = dados.temasQuiz || {};
  const estrelas = n => (n ? el('span', { class: 'estrelas-jogo' }, '★'.repeat(n) + '☆'.repeat(3 - n)) : null);
  a.append(
    // cabeçalho pequeno, para as fichas aparecerem logo
    el('div', { class: 'cabeca-jogo compacta' },
      el('h2', {}, el('span', { 'aria-hidden': 'true' }, `${j.icone} `), j.nome),
      el('p', {}, 'Escolha uma ficha para começar.')),
    el('div', { class: 'temas-quiz' },
      el('button', { class: 'tema-quiz tudo', type: 'button', onclick: () => ir('#/jogo/quiz/tudo') },
        el('span', { class: 'icone', 'aria-hidden': 'true' }, '🎲'),
        el('span', { class: 'texto' }, el('b', {}, 'De tudo um pouco'), el('small', {}, 'Perguntas misturadas'))),
      TEMAS_QUIZ.map(t => el('button', {
        class: 'tema-quiz', type: 'button', onclick: () => ir(`#/jogo/quiz/tema/${t.id}`),
      }, el('span', { class: 'icone', 'aria-hidden': 'true' }, t.icone),
      el('span', { class: 'texto' }, el('b', {}, t.nome), feitos[t.id] ? estrelas(feitos[t.id]) : null)))),
    el('p', { class: 'nota' }, 'Em cada tema saem dez perguntas, das mais fáceis para as mais difíceis.'));
}

/* ---------- Jogar ---------- */
async function jogar(jid, nivel, extra = {}) {
  const j = JOGOS[jid];
  if (!j || ![1, 2, 3, 4].includes(nivel)) { ir('#/'); return; }
  const titulo = j.tema ? j.nome : extra.temaQuiz ? `${j.nome} · ${extra.temaQuiz.nome}` : `${j.nome} · ${NIVEIS[nivel].nome}`;
  const pai = j.tema ? (jid === 'memfotos' && extra.tema ? `#/jogo/${jid}/${extra.tema}` : `#/jogo/${jid}`)
    : jid === 'quiz' && !extra.temaQuiz ? '#/jogo/quiz/tudo' : `#/jogo/${jid}`;
  const a = ecra(titulo, pai);
  a.append(el('div', { class: 'a-carregar' }, 'A preparar…'));
  const minhaVez = Symbol('jogo');
  ecraAtual = minhaVez;
  let iniciar;
  try { iniciar = await j.carregar(); } catch (e) { mostrarErro(a, e); return; }
  if (ecraAtual !== minhaVez) return;
  limpar(a);
  const r = iniciar(a, {
    ...extra,
    nivel,
    curto: false,
    aoTerminar: res => {
      if (ecraAtual !== minhaVez) return;
      registar(jid, nivel, res, extra);
      mostrarResultado(res, {
        repetir: () => router(),
        outro: () => ir(j.tema || jid === 'quiz' ? `#/jogo/${jid}` : `#/${j.seccao}`),
        outroTexto: j.tema || jid === 'quiz' ? '🎲 Escolher outro tema' : '🎲 Escolher outro jogo',
        nivelAcima: !j.tema && !extra.temaQuiz && nivel < 4 && res.estrelas >= 2 ? () => ir(`#/jogo/${jid}/${nivel + 1}`) : null,
        nivelAbaixo: !j.tema && !extra.temaQuiz && nivel > 1 && res.estrelas === 1 ? () => ir(`#/jogo/${jid}/${nivel - 1}`) : null,
      });
    },
  });
  limpeza = r instanceof Promise ? null : r;
  if (r instanceof Promise) r.then(f => { if (ecraAtual === minhaVez) limpeza = f; else if (typeof f === 'function') f(); }).catch(e => mostrarErro(a, e));
}
let ecraAtual = null;

// Regista o jogo, conta as rondas perfeitas e os temas de fotografias vistos.
function registar(jid, nivel, res, extra = {}) {
  if (extra.temaQuiz) {
    const t = dados.temasQuiz || (dados.temasQuiz = {});
    t[extra.temaQuiz.id] = Math.max(t[extra.temaQuiz.id] || 0, res.estrelas);
  }
  registarJogo(jid, nivel, res.estrelas);
  if (res.estrelas >= 3) marcar('tresEstrelas');
  if (extra.tema && extra.tema !== 'todos') {
    const t = dados.temasVistos || (dados.temasVistos = []);
    if (!t.includes(extra.tema)) { t.push(extra.tema); guardar(); }
  }
}

// Medalhas ganhas agora: um cartão que fica no ecrã (não se perde se a pessoa avançar depressa).
function blocoMedalhas(atrasoSom = 2400) {
  const novas = novasMedalhas();
  if (!novas.length) return null;
  setTimeout(() => som.medalha(), atrasoSom);
  return el('div', { class: 'novas-medalhas' },
    el('h3', {}, novas.length === 1 ? '🏅 Ganhou uma medalha nova!' : `🏅 Ganhou ${novas.length} medalhas novas!`),
    el('div', { class: 'medalhas' }, novas.map(m => el('div', { class: 'medalha ganha nova' },
      el('div', { class: 'medalha-icone', 'aria-hidden': 'true' }, m.icone), el('b', {}, m.nome), el('span', {}, m.desc)))));
}

function mostrarErro(a, e) {
  console.error(e);
  limpar(a).append(el('div', { class: 'resultado' },
    el('h2', {}, 'Ups! Algo correu mal.'),
    el('p', { class: 'frase' }, 'Não é culpa sua. Experimente voltar ao início e abrir o jogo outra vez.'),
    el('div', { class: 'fila-botoes' }, el('button', { class: 'btn laranja grande', type: 'button', onclick: () => ir('#/') }, '🏠 Voltar ao início'))));
}

function mostrarResultado(res, { repetir, outro, outroTexto, nivelAcima, nivelAbaixo }) {
  if (typeof limpeza === 'function') { try { limpeza(); } catch { /* ignora */ } }
  limpeza = null;
  app.classList.remove('ecra-cheio');
  limpar(app);
  atualizarEstrelas();
  window.scrollTo(0, 0);
  for (let k = 0; k < res.estrelas; k++) setTimeout(() => som.estrela(k), 250 + k * 380);
  if (res.recorde) setTimeout(() => { som.recorde(); festa(['🏆', '⭐', '✨', '🎉']); }, 250 + 3 * 380);
  else if (res.estrelas >= 3) setTimeout(() => { som.vitoria(); festa(); }, 250 + 3 * 380);
  app.append(el('div', { class: 'resultado' },
    el('div', { class: 'grande-estrelas', 'aria-label': `${res.estrelas} de 3 estrelas` },
      [1, 2, 3].map(k => el('span', { class: k <= res.estrelas ? '' : 'apagada', style: { animationDelay: `${0.25 + (k - 1) * 0.38}s` } }, '⭐'))),
    res.recorde ? el('div', { class: 'faixa-recorde' }, '🏆 Novo recorde pessoal!') : null,
    el('h2', {}, res.titulo || (res.estrelas >= 3 ? 'Fantástico!' : res.estrelas === 2 ? 'Muito bem!' : 'Ronda terminada!')),
    el('p', { class: 'frase' }, fraseFinal(res.estrelas)),
    el('div', { class: 'numeros' }, (res.numeros || []).map(n => el('div', {}, el('b', {}, n.valor), el('span', {}, n.rotulo)))),
    blocoMedalhas(),
    el('div', { class: 'fila-botoes' },
      el('button', { class: 'btn verde grande', type: 'button', onclick: repetir }, '🔁 Jogar outra vez'),
      nivelAcima ? el('button', { class: 'btn roxo grande', type: 'button', onclick: nivelAcima }, '⬆ Experimentar o nível seguinte') : null,
      nivelAbaixo ? el('button', { class: 'btn claro grande', type: 'button', onclick: nivelAbaixo }, '🌱 Experimentar um nível mais calmo') : null,
      el('button', { class: 'btn claro grande', type: 'button', onclick: outro }, outroTexto || '🎲 Escolher outro jogo'))));
}

/* ---------- Treino do Dia ---------- */
function exerciciosDeHoje() {
  const r = geradorSemente(`treino-${hojeISO()}`);
  return GRUPOS_TREINO.map(g => g[Math.floor(r() * g.length)]);
}

function treino() {
  const a = ecra('Treino do Dia', '#/');
  const lista = exerciciosDeHoje();
  const feito = dados.treinos.includes(hojeISO());
  a.append(
    el('div', { class: 'cabeca-jogo' },
      el('div', { class: 'icone-grande', 'aria-hidden': 'true' }, '☀️'),
      el('h2', {}, feito ? 'Treino do Dia concluído! ✅' : 'O treino de hoje'),
      el('p', {}, feito ? 'Muito bem! Amanhã há exercícios novos. Se quiser, pode repetir o de hoje.' : 'Quatro exercícios curtos, um de cada tipo. Demora uns 10 minutos.')),
    el('div', { class: 'painel', style: { maxWidth: '640px', margin: '0 auto 16px' } },
      el('h3', {}, 'Exercícios de hoje'),
      el('table', { class: 'tabela-prog' }, el('tbody', {},
        lista.map((jid, k) => el('tr', {}, el('td', {}, `${k + 1}. ${JOGOS[jid].icone} ${JOGOS[jid].nome}`), el('td', {}, JOGOS[jid].desc)))))),
    el('p', { class: 'centrado', style: { fontWeight: 700, marginBottom: '8px' } }, 'Escolha o nível do treino:'),
    el('div', { class: 'niveis' }, [1, 2, 3, 4].map(n => el('button', {
      class: `nivel-btn n${n}`, type: 'button',
      onclick: () => { dados.def.nivelTreino = n; guardar(); correrTreino(lista, n); },
    },
    el('div', { class: 'icone', 'aria-hidden': 'true' }, NIVEIS[n].icone),
    el('div', {}, el('b', {}, NIVEIS[n].nome), el('span', {}, ['Para começar o dia com calma.', 'Um bom equilíbrio.', 'Para quem está em grande forma.', 'Só para mestres!'][n - 1])),
    dados.def.nivelTreino === n ? el('div', { class: 'ultimo' }, 'Último jogado') : null))),
  );
}

function correrTreino(lista, nivel) {
  correrSequencia(lista.map(jid => ({ jid, nivel, opcoes: { curto: true } })), {
    titulo: 'Treino do Dia', pai: '#/treino', registarCada: true,
    aoFim: resultados => {
      const h = hojeISO();
      if (!dados.treinos.includes(h)) dados.treinos.push(h);
      if (dados.treinos.length > 400) dados.treinos = dados.treinos.slice(-400);
      guardar();
      const a = ecra('Treino do Dia', '#/');
      const total = resultados.reduce((t, r) => t + r.res.estrelas, 0);
      const media = Math.round(total / resultados.length);
      som.vitoria();
      festa(['☀️', '⭐', '🎉', '🌟', '👏']);
      a.append(el('div', { class: 'resultado' },
        el('div', { class: 'carimbo-grande', 'aria-hidden': 'true' }, el('span', {}, '✔'), el('small', {}, new Date().getDate())),
        el('h2', {}, 'Treino do dia concluído!'),
        el('p', { class: 'frase' }, `${fraseFinal(media)} Ganhou ${total} ${total === 1 ? 'estrela' : 'estrelas'} e o carimbo de hoje já está no calendário.`),
        el('div', { class: 'painel', style: { marginTop: '18px', textAlign: 'left' } },
          el('table', { class: 'tabela-prog' }, el('tbody', {},
            resultados.map(r => el('tr', {}, el('td', {}, `${JOGOS[r.jid].icone} ${JOGOS[r.jid].nome}`), el('td', {}, '⭐'.repeat(r.res.estrelas))))))),
        el('p', { class: 'frase' }, `🔥 ${diasSeguidos()} ${diasSeguidos() === 1 ? 'dia seguido' : 'dias seguidos'} a treinar. Volte amanhã para manter a sequência!`),
        blocoMedalhas(1500),
        el('div', { class: 'fila-botoes' },
          el('button', { class: 'btn laranja grande', type: 'button', onclick: () => ir('#/') }, '🏠 Voltar ao início'),
          el('button', { class: 'btn claro grande', type: 'button', onclick: () => ir('#/progresso') }, '📅 Ver o calendário'))));
    },
  });
}

// Corre uma sequência de exercícios com um ecrã de passagem entre eles.
function correrSequencia(passos, { titulo, pai, registarCada, aoFim }) {
  const resultados = [];
  const minhaVez = Symbol('sequencia');
  ecraAtual = minhaVez;

  function intervalo(k) {
    if (ecraAtual !== minhaVez) return;
    const { jid } = passos[k];
    const j = JOGOS[jid];
    const a = ecra(`${titulo} · ${k + 1} de ${passos.length}`, pai);
    ecraAtual = minhaVez;
    a.append(el('div', { class: 'resultado' },
      iconeJogo(j, 'icone-grande'),
      el('h2', {}, `Exercício ${k + 1} de ${passos.length}`),
      el('p', { class: 'frase', style: { fontWeight: 800, color: 'var(--texto)' } }, j.nome),
      el('p', { class: 'frase' }, j.ajuda),
      el('div', { class: 'fila-botoes' }, el('button', { class: 'btn verde grande', type: 'button', onclick: () => correr(k) }, k === 0 ? 'Começar ▶' : 'Continuar ▶'))));
    a.querySelector('.btn').focus({ preventScroll: true });
  }

  async function correr(k) {
    const { jid, nivel, opcoes } = passos[k];
    const j = JOGOS[jid];
    const a = ecra(`${titulo} · ${j.nome}`, pai);
    ecraAtual = minhaVez;
    a.append(el('div', { class: 'a-carregar' }, 'A preparar…'));
    let iniciar;
    try { iniciar = await j.carregar(); } catch (e) { mostrarErro(a, e); return; }
    if (ecraAtual !== minhaVez) return;
    limpar(a);
    const r = iniciar(a, {
      ...opcoes,
      nivel,
      aoTerminar: res => {
        if (ecraAtual !== minhaVez) return;
        if (registarCada) registar(jid, nivel, res);
        resultados.push({ jid, res });
        if (k + 1 < passos.length) intervalo(k + 1);
        else aoFim(resultados);
      },
    });
    limpeza = r instanceof Promise ? null : r;
    if (r instanceof Promise) r.then(f => { if (ecraAtual === minhaVez) limpeza = f; else if (typeof f === 'function') f(); }).catch(e => mostrarErro(a, e));
  }

  intervalo(0);
}

/* ---------- Teste do Cérebro ---------- */
const pontosTeste = () => (dados.testes || []).map(t => ({ d: t.d, v: t.idade }));
const ultimoTeste = () => (dados.testes && dados.testes.length ? dados.testes[dados.testes.length - 1] : null);

function frasePorIdade(idade) {
  if (idade <= 35) return 'Um cérebro jovem e ágil! 💡✨';
  if (idade <= 50) return 'Está em grande forma! 💪';
  if (idade <= 65) return 'Boa forma — e treinar um bocadinho todos os dias ajuda sempre! 🌿';
  return 'Cada treino conta. Volte amanhã e veja a diferença! 🌱';
}

function teste() {
  const a = ecra('Teste do Cérebro', '#/');
  const ultimo = ultimoTeste();
  a.append(
    el('div', { class: 'cabeca-jogo' },
      el('div', { class: 'icone-grande', 'aria-hidden': 'true' }, '🎯'),
      el('h2', {}, 'Que idade tem o seu cérebro?'),
      el('p', {}, 'São três exercícios rápidos: Cores Trocadas, Contas Relâmpago e Memória de Palavras. Demora uns 3 minutos. Faça com calma, mas sem distrações.')),
    ultimo ? el('div', { class: 'painel centrado' }, el('h3', {}, 'Da última vez'), el('p', { class: 'idade-pequena' }, `${ultimo.idade} anos`), el('p', { class: 'nota' }, `em ${ultimo.d.split('-').reverse().join('/')}`)) : '',
    el('div', { class: 'fila-botoes' }, el('button', { class: 'btn verde grande', type: 'button', onclick: correrTeste }, '▶ Começar o teste')),
    el('div', { class: 'painel' }, graficoLinha(pontosTeste(), { titulo: '📈 A sua evolução', formatar: v => `${v} anos`, menorMelhor: true })),
    el('p', { class: 'nota' }, 'É só um jogo para treinar o cérebro a brincar — não é um teste médico.'),
  );
}

function correrTeste() {
  correrSequencia([
    { jid: 'cores', nivel: 2, opcoes: { rondas: 10, modoTeste: true } },
    { jid: 'relampago', nivel: 2, opcoes: { rondas: 10, modoTeste: true } },
    { jid: 'palavras', nivel: 1, opcoes: { modoTeste: true } },
  ], {
    titulo: 'Teste do Cérebro', pai: '#/teste',
    aoFim: async resultados => {
      const { idadeDaCabeca } = await import('./jogos/treino.js');
      const m = {};
      resultados.forEach(r => { m[r.jid] = r.res.metricas; });
      const idade = idadeDaCabeca(m);
      const lista = dados.testes || (dados.testes = []);
      const hoje = hojeISO();
      const anterior = lista.filter(t => t.d !== hoje).slice(-1)[0];
      const deHoje = lista.find(t => t.d === hoje);
      if (deHoje) deHoje.idade = Math.min(deHoje.idade, idade); else lista.push({ d: hoje, idade });
      if (lista.length > 200) lista.splice(0, lista.length - 200);
      registarJogo('teste', 1, idade <= 50 ? 3 : idade <= 65 ? 2 : 1);
      guardar();
      const a = ecra('Teste do Cérebro', '#/');
      som.vitoria();
      festa(['💡', '⭐', '✨', '🎯']);
      const melhorou = anterior && idade < anterior.idade;
      a.append(el('div', { class: 'resultado' },
        el('p', { class: 'frase' }, 'O seu cérebro está em forma de quem tem'),
        el('div', { class: 'idade-cabeca' }, String(idade), el('small', {}, 'anos')),
        el('h2', {}, frasePorIdade(idade)),
        anterior ? el('p', { class: 'frase' }, melhorou ? `🎉 Da última vez foram ${anterior.idade} anos: o seu cérebro ficou ${anterior.idade - idade} ${anterior.idade - idade === 1 ? 'ano' : 'anos'} mais novo!` : `Da última vez foram ${anterior.idade} anos. Amanhã há mais!`) : null,
        el('div', { class: 'numeros' },
          el('div', {}, el('b', {}, `${(m.cores.ms / 1000).toFixed(1).replace('.', ',')} s`), el('span', {}, 'cores trocadas')),
          el('div', {}, el('b', {}, `${(m.relampago.ms / 1000).toFixed(1).replace('.', ',')} s`), el('span', {}, 'contas relâmpago')),
          el('div', {}, el('b', {}, `${m.palavras.acertos} de ${m.palavras.total}`), el('span', {}, 'palavras lembradas'))),
        el('div', { class: 'painel', style: { marginTop: '18px' } }, graficoLinha(pontosTeste(), { titulo: '📈 A sua evolução', formatar: v => `${v} anos`, menorMelhor: true })),
        blocoMedalhas(1800),
        el('p', { class: 'nota' }, 'É só um jogo para treinar o cérebro a brincar — não é um teste médico.'),
        el('div', { class: 'fila-botoes' },
          el('button', { class: 'btn laranja grande', type: 'button', onclick: () => ir('#/') }, '🏠 Voltar ao início'),
          el('button', { class: 'btn claro grande', type: 'button', onclick: () => ir('#/cabeca') }, '💡 Treinar mais'))));
    },
  });
}

/* ---------- Progresso ---------- */
const MESES_NOME = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

// Calendário do mês com um carimbo em cada dia de treino.
function calendario(ano, mes) {
  const caixa = el('div', { class: 'calendario' });
  const dias = new Set(dados.dias);
  const treinos = new Set(dados.treinos);
  const desenhar = (y, m) => {
    limpar(caixa);
    const primeiro = new Date(y, m, 1);
    const nDias = new Date(y, m + 1, 0).getDate();
    const vazio = (primeiro.getDay() + 6) % 7; // segunda-feira primeiro
    const hoje = hojeISO();
    let jogados = 0;
    const celulas = [];
    for (let k = 0; k < vazio; k++) celulas.push(el('div', { class: 'cal-dia vazio' }));
    for (let d = 1; d <= nDias; d++) {
      const iso = hojeISO(new Date(y, m, d));
      const treinou = treinos.has(iso);
      const jogou = dias.has(iso);
      if (jogou) jogados++;
      celulas.push(el('div', { class: `cal-dia${jogou ? ' jogou' : ''}${treinou ? ' treinou' : ''}${iso === hoje ? ' hoje' : ''}`, title: treinou ? 'Treino do Dia feito' : jogou ? 'Jogou neste dia' : '' },
        el('span', { class: 'num' }, d), jogou ? el('span', { class: 'carimbo', 'aria-label': treinou ? 'treino feito' : 'jogou' }, treinou ? '★' : '✔') : null));
    }
    const anterior = el('button', { class: 'btn claro', type: 'button', 'aria-label': 'Mês anterior', onclick: () => { const d = new Date(y, m - 1, 1); desenhar(d.getFullYear(), d.getMonth()); } }, '◀');
    const seguinte = el('button', { class: 'btn claro', type: 'button', 'aria-label': 'Mês seguinte', onclick: () => { const d = new Date(y, m + 1, 1); desenhar(d.getFullYear(), d.getMonth()); } }, '▶');
    caixa.append(
      el('div', { class: 'cal-topo' }, anterior, el('b', {}, `${MESES_NOME[m][0].toUpperCase()}${MESES_NOME[m].slice(1)} de ${y}`), seguinte),
      el('div', { class: 'cal-grelha' }, ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map(n => el('div', { class: 'cal-nome' }, n)), celulas),
      el('p', { class: 'nota' }, `${jogados} ${jogados === 1 ? 'dia' : 'dias'} com jogos neste mês · ✔ jogou · ★ fez o Treino do Dia`));
  };
  desenhar(ano, mes);
  return caixa;
}

function progresso() {
  const a = ecra('O Meu Progresso', '#/');
  novasMedalhas(); // atribui as que já foram merecidas (ex.: dias seguidos)
  const seguidos = diasSeguidos();
  const jogados = Object.entries(dados.jogos).filter(([jid]) => JOGOS[jid]).sort((x, y) => y[1].vezes - x[1].vezes);
  const ganhas = dados.medalhas || {};
  const nGanhas = MEDALHAS.filter(m => ganhas[m.id]).length;
  const hist = dados.historico || {};
  const graficos = [];
  for (const n of [1, 2, 3, 4]) {
    const k = `relampago-${n}-20`;
    if (hist[k]) graficos.push(graficoLinha(hist[k], { titulo: `⚡ Contas Relâmpago · ${NIVEIS[n].nome} (tempo)`, formatar: v => `${Math.round(v / 1000)} s`, menorMelhor: true }));
  }
  for (const n of [1, 2, 3, 4]) {
    const k = `cores-${n}-15`;
    if (hist[k]) graficos.push(graficoLinha(hist[k], { titulo: `🎨 Cores Trocadas · ${NIVEIS[n].nome} (tempo)`, formatar: v => `${Math.round(v / 1000)} s`, menorMelhor: true }));
  }
  if (hist['leitura-ppm']) graficos.push(graficoLinha(hist['leitura-ppm'], { titulo: '📖 Leitura em Voz Alta (palavras por minuto)', formatar: v => `${v}` }));
  if (dados.testes && dados.testes.length) graficos.unshift(graficoLinha(pontosTeste(), { titulo: '🎯 Teste do Cérebro (idade)', formatar: v => `${v} anos`, menorMelhor: true }));
  const hoje = new Date();
  a.append(
    el('h2', { class: 'titulo-seccao' }, '🏅 O Meu Progresso'),
    el('p', { class: 'sub' }, 'Tudo fica guardado neste aparelho.'),
    el('div', { class: 'resumo' },
      el('div', { class: 'resumo-item' }, el('div', { class: 'icone' }, '⭐'), el('div', {}, el('b', {}, dados.estrelas), el('span', {}, dados.estrelas === 1 ? 'estrela' : 'estrelas'))),
      el('div', { class: 'resumo-item' }, el('div', { class: 'icone' }, '🔥'), el('div', {}, el('b', {}, seguidos), el('span', {}, seguidos === 1 ? 'dia seguido' : 'dias seguidos'))),
      el('div', { class: 'resumo-item' }, el('div', { class: 'icone' }, '🏅'), el('div', {}, el('b', {}, `${nGanhas}/${MEDALHAS.length}`), el('span', {}, 'medalhas')))),
    el('div', { class: 'painel' }, el('h3', {}, '📅 Calendário de treinos'), calendario(hoje.getFullYear(), hoje.getMonth())),
    el('div', { class: 'painel' },
      el('h3', {}, `🏅 Medalhas (${nGanhas} de ${MEDALHAS.length})`),
      el('div', { class: 'medalhas' }, MEDALHAS.map(m => el('div', { class: `medalha${ganhas[m.id] ? ' ganha' : ''}` },
        el('div', { class: 'medalha-icone', 'aria-hidden': 'true' }, m.icone),
        el('b', {}, m.nome),
        el('span', {}, ganhas[m.id] ? `Ganha a ${ganhas[m.id].split('-').reverse().join('/')}` : m.desc))))),
    graficos.length ? el('div', { class: 'painel' }, el('h3', {}, '📈 A sua evolução'), graficos) : '',
    el('div', { class: 'painel' },
      el('h3', {}, '🃏 Cartas e Tabuleiro'),
      el('table', { class: 'tabela-prog' }, el('tbody', {},
        [1, 2, 3, 4].filter(n => n < 4 || dados.pac.jogados[4]).map(n => el('tr', {},
          el('td', {}, `Paciência · ${NIVEIS[n].nome}`),
          el('td', {}, `${dados.pac.ganhos[n] || 0} ${dados.pac.ganhos[n] === 1 ? 'vitória' : 'vitórias'} em ${dados.pac.jogados[n] || 0} ${dados.pac.jogados[n] === 1 ? 'jogo' : 'jogos'}`))),
        el('tr', {}, el('td', {}, 'Dominó'), el('td', {}, dados.domino ? `${dados.domino.ganhos} ${dados.domino.ganhos === 1 ? 'vitória' : 'vitórias'} · ${dados.domino.perdidos} ${dados.domino.perdidos === 1 ? 'derrota' : 'derrotas'}` : 'ainda por jogar')),
        [['galo', 'Jogo do Galo'], ['4emlinha', '4 em Linha'], ['damas', 'Damas'], ['batalha', 'Batalha Naval']].filter(([k]) => dados.tabuleiro && dados.tabuleiro[k]).map(([k, nome]) => {
          const r = dados.tabuleiro[k];
          const empates = k === 'batalha' ? '' : ` · ${r.empates} ${r.empates === 1 ? 'empate' : 'empates'}`; // na Batalha Naval não há empates
          return el('tr', {}, el('td', {}, nome), el('td', {}, `${r.ganhos} ${r.ganhos === 1 ? 'vitória' : 'vitórias'}${empates} · ${r.perdidos} ${r.perdidos === 1 ? 'derrota' : 'derrotas'}`));
        })))),
    el('div', { class: 'painel' },
      el('h3', {}, '🎲 Jogos'),
      jogados.length
        ? el('table', { class: 'tabela-prog' }, el('tbody', {}, jogados.map(([jid, r]) => el('tr', {},
          el('td', {}, `${JOGOS[jid].icone} ${JOGOS[jid].nome}`),
          el('td', {}, `${r.vezes} ${r.vezes === 1 ? 'vez' : 'vezes'} · melhor ${'★'.repeat(Math.max(0, ...Object.values(r.melhor || {})))}`)))))
        : el('p', {}, 'Ainda não jogou nenhum jogo. Que tal começar pelo Treino do Dia?')),
  );
}

/* ---------- Atualizações ---------- */
let atualizacaoPronta = false;
// Recarrega para a versão nova, mas só no ecrã inicial. Devolve true se recarregou.
function aplicarAtualizacao() {
  if (!atualizacaoPronta) return false;
  const h = location.hash.replace(/^#\/?/, '');
  if (h) return false; // a meio de um jogo ou de outro ecrã: fica para quando voltar ao início
  let ultima = 0;
  try { ultima = Number(sessionStorage.getItem('jogos-recarregou')) || 0; } catch { /* nada */ }
  if (Date.now() - ultima < 15000) return false; // nunca em ciclo
  try { sessionStorage.setItem('jogos-recarregou', String(Date.now())); } catch { /* nada */ }
  guardar();
  location.reload();
  return true;
}

function botaoAtualizar() {
  if (!('serviceWorker' in navigator) || location.protocol !== 'https:') return null;
  const b = el('button', { class: 'btn claro', type: 'button' }, '🔄 Procurar atualizações');
  b.addEventListener('click', () => {
    b.disabled = true;
    b.textContent = '⏳ A procurar…';
    navigator.serviceWorker.getRegistration().then(r => (r ? r.update().then(() => r) : null)).then(r => {
      if (r && (r.installing || r.waiting)) {
        b.textContent = '⏳ A atualizar… o jogo vai recomeçar daqui a pouco.';
        navigator.serviceWorker.addEventListener('controllerchange', () => location.reload());
        setTimeout(() => location.reload(), 10000);
      } else {
        b.textContent = '✅ Já tem a versão mais recente';
      }
    }).catch(() => { b.disabled = false; b.textContent = '🔄 Procurar atualizações'; aviso('Sem internet: tente mais tarde.'); });
  });
  return b;
}

// Versão que está neste aparelho (útil para saber se já chegou a última).
function versaoInstalada() {
  const nota = el('p', { class: 'nota', style: { marginTop: '8px' } }, '');
  fetch('ficheiros.js').then(r => r.text()).then(t => {
    const m = t.match(/jogos-do-jose-\w+-(\w+)/);
    if (m) nota.textContent = `Versão neste aparelho: ${m[1].slice(0, 6)}`;
  }).catch(() => {});
  return nota;
}

/* ---------- Estado offline ---------- */
function estadoOffline() {
  const e = el('div', { class: 'estado-offline' }, '⏳ A verificar…');
  if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) {
    e.textContent = location.protocol === 'https:' ? '⏳ Ainda a guardar… volte a abrir os jogos daqui a pouco.' : 'ℹ️ Só funciona no site publicado.';
    return e;
  }
  const canal = new MessageChannel();
  canal.port1.onmessage = ({ data }) => {
    const pronto = data && data.guardados >= data.total;
    e.classList.toggle('pronto', pronto);
    e.textContent = pronto ? '✅ Pronto para jogar sem internet' : `⏳ A guardar: ${data.guardados} de ${data.total} ficheiros`;
  };
  navigator.serviceWorker.controller.postMessage({ tipo: 'estado' }, [canal.port2]);
  return e;
}

/* ---------- Definições ---------- */
function definicoes() {
  const a = ecra('Definições', '#/');
  function segmentos(opcoes, atual, aoMudar) {
    const caixa = el('div', { class: 'segmentos' });
    opcoes.forEach(([valor, texto]) => {
      caixa.append(el('button', {
        type: 'button', 'aria-pressed': String(valor === atual),
        onclick: e => {
          caixa.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false'));
          e.currentTarget.setAttribute('aria-pressed', 'true');
          aoMudar(valor);
          guardar();
        },
      }, texto));
    });
    return caixa;
  }
  const campoNome = el('input', { class: 'campo-nome', id: 'nome', type: 'text', maxlength: 20, value: dados.nome, placeholder: 'Opcional', autocomplete: 'given-name' });
  campoNome.addEventListener('change', () => { mudarNome(campoNome.value.trim()); dados.boasVindas = true; guardar(); aviso('Nome guardado. 👍'); });
  const campoClube = el('select', { class: 'campo-nome', id: 'clube' }, CLUBES.map(([id, nome]) => el('option', { value: id }, nome)));
  campoClube.value = dados.def.clube || '';
  campoClube.addEventListener('change', () => { dados.def.clube = campoClube.value; guardar(); aplicarDefinicoes(); aviso(campoClube.value ? 'As costas das cartas ficam com as cores do clube. ⚽' : 'Cartas com as cores do jogo.'); });
  let tApagar = null;
  const btnApagar = el('button', { class: 'btn claro', type: 'button' }, '🗑️ Apagar o progresso');
  btnApagar.addEventListener('click', () => {
    if (!btnApagar.dataset.confirmar) {
      btnApagar.dataset.confirmar = '1';
      btnApagar.textContent = 'Tem a certeza? Toque outra vez';
      tApagar = setTimeout(() => { delete btnApagar.dataset.confirmar; btnApagar.textContent = '🗑️ Apagar o progresso'; }, 4000);
      return;
    }
    clearTimeout(tApagar);
    const def = dados.def;
    const nome = dados.nome;
    const boasVindas = dados.boasVindas;
    Object.keys(dados).forEach(k => delete dados[k]);
    Object.assign(dados, { nome, def, universal: true, boasVindas, estrelas: 0, jogos: {}, dias: [], treinos: [], vistos: {}, pac: { ganhos: { 1: 0, 2: 0, 3: 0 }, jogados: { 1: 0, 2: 0, 3: 0 } }, medalhas: {}, recordes: {}, historico: {}, feitos: {}, testes: [], temasVistos: [] });
    guardar();
    atualizarEstrelas();
    aviso('O progresso foi apagado. Começamos do zero! 🌱');
    delete btnApagar.dataset.confirmar;
    btnApagar.textContent = '🗑️ Apagar o progresso';
  });

  a.append(
    el('h2', { class: 'titulo-seccao' }, '⚙️ Definições'),
    el('p', { class: 'sub' }, 'As alterações ficam guardadas automaticamente.'),
    el('div', { class: 'painel' },
      el('div', { class: 'opcao-def' }, el('label', { for: 'nome' }, 'Como gosta que lhe chamemos?'), campoNome),
      el('div', { class: 'opcao-def' }, el('label', { for: 'clube' }, 'Clube do coração (muda as cores das costas das cartas)'), campoClube),
      el('div', { class: 'opcao-def' }, el('span', { class: 'rotulo' }, `Quem joga neste aparelho: ${pessoas.lista.length === 1 ? 'só uma pessoa' : `${pessoas.lista.length} pessoas`}`),
        el('button', { class: 'btn claro', type: 'button', onclick: () => ir('#/pessoas') }, '👥 Pessoas')),
      el('div', { class: 'opcao-def' }, el('span', { class: 'rotulo' }, 'Tamanho da letra'),
        segmentos([[0, 'Normal'], [1, 'Grande'], [2, 'Muito grande']], dados.def.letra, v => { dados.def.letra = v; aplicarDefinicoes(); })),
      el('div', { class: 'opcao-def' }, el('span', { class: 'rotulo' }, 'Sons'),
        segmentos([[true, '🔊 Ligados'], [false, '🔇 Desligados']], dados.def.som, v => { dados.def.som = v; if (v) som.certo(); })),
      vozDisponivel() ? el('div', { class: 'opcao-def' }, el('span', { class: 'rotulo' }, 'Ler as perguntas em voz alta'),
        segmentos([[true, 'Sim'], [false, 'Não']], dados.def.voz, v => { dados.def.voz = v; })) : null,
      // A leitura é sempre em português de Portugal; se o telemóvel não tiver essa voz, explica-se como a instalar.
      vozDisponivel() && temVozDePortugal() === false ? el('p', { class: 'nota-voz' },
        '🗣️ Este aparelho ainda não tem a voz «Português (Portugal)». Para a instalar: abra as Definições do telemóvel, procure «Texto para voz» (ou «Saída de texto para voz») e, nos dados de voz, escolha e instale «Português (Portugal)».') : null,
      'vibrate' in navigator ? el('div', { class: 'opcao-def' }, el('span', { class: 'rotulo' }, 'Vibrar ao acertar e ao errar'),
        segmentos([[true, 'Sim'], [false, 'Não']], dados.def.vibrar !== false, v => { dados.def.vibrar = v; if (v) navigator.vibrate(30); })) : null,
      el('div', { class: 'opcao-def' }, el('span', { class: 'rotulo' }, `Animações${aparelhoFraco() ? ' (este aparelho é mais lento: «Automático» poupa-o)' : ''}`),
        segmentos([['auto', 'Automático'], [false, 'Completas'], [true, 'Leves']], dados.def.leve == null ? 'auto' : dados.def.leve, v => { dados.def.leve = v === 'auto' ? null : v; aplicarDefinicoes(); })),
      el('div', { class: 'opcao-def' }, el('span', { class: 'rotulo' }, 'Letras das cartas'),
        segmentos([['int', 'A K Q J'], ['pt', 'A R D V']], dados.def.letras === 'pt' ? 'pt' : 'int', v => { dados.def.letras = v; }))),
    el('div', { class: 'painel' },
      el('h3', {}, '📶 Jogar sem internet'),
      estadoOffline(),
      el('p', { style: { marginTop: '10px' } }, 'Depois de abrir os jogos uma vez com internet, ficam guardados neste aparelho e funcionam sem rede. Quando há novidades, o jogo atualiza-se sozinho no ecrã inicial.'),
      el('div', { class: 'fila-botoes', style: { justifyContent: 'flex-start', marginTop: '10px' } }, botaoAtualizar()),
      versaoInstalada()),
    el('div', { class: 'painel' },
      el('h3', {}, '📱 Pôr no ecrã principal'),
      el('p', {}, 'Para abrir os jogos como uma aplicação: no iPhone ou iPad, toque em «Partilhar» e depois em «Adicionar ao ecrã principal». No Android, abra o menu ⋮ do Chrome e escolha «Adicionar ao ecrã principal» (ou «Instalar aplicação»). Depois de instalado, funciona mesmo sem internet.')),
    el('div', { class: 'painel' },
      el('h3', {}, '📷 Fotografias'),
      el('p', {}, el('a', { href: '#/creditos' }, 'Ver os créditos das fotografias'))),
    el('div', { class: 'painel' },
      el('h3', {}, 'Recomeçar do zero'),
      el('p', { style: { marginBottom: '12px' } }, 'Apaga as estrelas, os dias e as vitórias guardados neste aparelho.'),
      btnApagar),
  );
}

/* ---------- Para Ler e Rir (só para entretenimento: sem pontos nem relógio) ---------- */
const LER = {
  anedotas: { nome: 'Anedotas', icone: '😄', desc: 'Anedotas para rir com a família.', chave: 'ANEDOTAS', cor: 'laranja' },
  fabulas: { nome: 'Fábulas', icone: '🦊', desc: 'Esopo, Fedro e La Fontaine, com a moral da história.', chave: 'FABULAS', cor: 'verde', tipo: 'Fábula' },
  contos: { nome: 'Contos e lendas', icone: '🏰', desc: 'Histórias e lendas da tradição portuguesa.', chave: 'CONTOS', cor: 'azul', tipo: 'Conto' },
  divertidas: { nome: 'Histórias divertidas', icone: '😂', desc: 'Casos da aldeia para sorrir.', chave: 'DIVERTIDAS', cor: 'roxo', tipo: 'História divertida' },
  poemas: { nome: 'Poemas e quadras', icone: '🎶', desc: 'Quadras, cantigas e poemas de sempre.', chave: 'POEMAS', cor: 'foto', tipo: 'Poema' },
  classicos: { nome: 'Clássicos portugueses', icone: '✒️', desc: 'Páginas de Camões, Gil Vicente, Garrett, Camilo, Eça, Júlio Dinis, Pessoa e outros.', chave: 'CLASSICOS', cor: 'verde', tipo: 'Clássico' },
};
const lidos = cat => (dados.lidos || (dados.lidos = {}))[cat] || (dados.lidos[cat] = []);

async function carregarHistorias(a, minhaVez) {
  a.append(el('div', { class: 'a-carregar' }, 'A preparar…'));
  let h;
  try { h = await import('./dados/historias.js'); } catch (e) { mostrarErro(a, e); return null; }
  if (ecraAtual !== minhaVez) return null;
  limpar(a);
  return h;
}

async function lerInicio() {
  const a = ecra('Para Ler e Rir', '#/');
  const minhaVez = Symbol('ler');
  ecraAtual = minhaVez;
  const h = await carregarHistorias(a, minhaVez);
  if (!h) return;
  a.append(
    el('h2', { class: 'titulo-seccao' }, '📚 Para Ler e Rir'),
    el('p', { class: 'sub' }, 'Só para se divertir: sem pontos nem relógio. Os textos também se podem ouvir em voz alta.'),
    el('div', { class: 'menu-principal' }, Object.entries(LER).filter(([, c]) => h[c.chave].length).map(([id, c]) =>
      botaoMenu(c.cor, c.icone, c.nome, `${c.desc} (${h[c.chave].length})`, `#/ler/${id}`))));
}

// Lista de títulos (fábulas, contos, histórias, poemas), com ✓ nos que já foram lidos.
async function lerLista(cat) {
  const c = LER[cat];
  const a = ecra(c.nome, '#/ler');
  const minhaVez = Symbol('ler');
  ecraAtual = minhaVez;
  const h = await carregarHistorias(a, minhaVez);
  if (!h) return;
  const lista = h[c.chave];
  const feitos = lidos(cat);
  a.append(
    el('h2', { class: 'titulo-seccao' }, `${c.icone} ${c.nome}`),
    el('p', { class: 'sub' }, `${c.desc} Toque num título para ler.`),
    el('div', { class: 'lista-leitura' }, lista.map((t, i) => el('button', {
      class: `item-leitura${feitos.includes(t.id) ? ' lido' : ''}`, type: 'button', onclick: () => ir(`#/ler/${cat}/${t.id}`),
    }, el('span', { class: 'num', 'aria-hidden': 'true' }, feitos.includes(t.id) ? '✓' : String(i + 1)),
    el('span', { class: 'txt' }, el('b', {}, t.titulo), t.autor || t.origem ? el('small', {}, t.autor || t.origem) : null)))));
}

// Botão «Ouvir», no topo de cada texto: lê em voz alta e, a meio, serve para parar.
function botaoOuvir(texto) {
  if (!vozDisponivel()) return null;
  const b = el('button', { class: 'btn claro btn-ouvir-texto', type: 'button' }, '🔊 Ouvir');
  let aLer = false;
  let vez = 0; // cada leitura tem o seu número: um «fim» atrasado de uma leitura antiga não mexe no botão
  const parar = () => { aLer = false; b.textContent = '🔊 Ouvir'; };
  b.addEventListener('click', () => {
    vez++;
    if (aLer) { calar(); parar(); return; }
    const minha = vez;
    aLer = true;
    b.textContent = '⏹ Parar';
    falarLongo(texto, () => { if (minha === vez && b.isConnected) parar(); });
  });
  return b;
}

// Um texto: «Ouvir» no topo, parágrafos (ou versos, nos poemas), moral nas fábulas, anterior e seguinte.
async function lerTexto(cat, id) {
  const c = LER[cat];
  const a = ecra(c.nome, `#/ler/${cat}`);
  const minhaVez = Symbol('ler');
  ecraAtual = minhaVez;
  const h = await carregarHistorias(a, minhaVez);
  if (!h) return;
  const lista = h[c.chave];
  const i = lista.findIndex(t => t.id === id);
  if (i < 0) { ir(`#/ler/${cat}`); return; }
  const t = lista[i];
  const feitos = lidos(cat);
  if (!feitos.includes(t.id)) { feitos.push(t.id); guardar(); }
  const poema = cat === 'poemas' || t.verso;
  // Nos poemas, cada verso é uma linha; se não couber, continua com recuo (como nos livros).
  const corpo = el('div', { class: `leitura-texto${poema ? ' poema' : ''}` }, t.texto.split(/\n{2,}/).map(p =>
    el('p', {}, poema ? p.split('\n').map(v => el('span', { class: 'verso' }, v)) : p)));
  const falado = `${t.titulo}. ${t.texto}${t.moral ? `\n\nMoral da história: ${t.moral}` : ''}`;
  const anterior = lista[i - 1];
  const seguinte = lista[i + 1];
  a.append(el('article', { class: 'leitura' },
    el('div', { class: 'etiqueta' }, cat === 'fabulas' ? `Fábula · ${t.autor}` : (t.autor || t.origem || c.tipo)),
    el('h2', {}, t.titulo),
    t.obra ? el('p', { class: 'leitura-obra' }, t.obra) : null,
    vozDisponivel() ? el('div', { class: 'leitura-ouvir' }, botaoOuvir(falado)) : null,
    corpo,
    t.moral ? el('div', { class: 'moral' }, el('b', {}, '💡 Moral da história: '), t.moral) : null,
    t.fonte ? el('p', { class: 'fonte' }, 'Texto: ', el('a', { href: t.fonte, target: '_blank', rel: 'noopener' }, 'ver a fonte')) : null),
  el('div', { class: 'fila-botoes leitura-botoes' },
    anterior ? el('button', { class: 'btn claro grande', type: 'button', onclick: () => ir(`#/ler/${cat}/${anterior.id}`) }, '◀ Anterior') : null,
    seguinte ? el('button', { class: 'btn verde grande', type: 'button', onclick: () => ir(`#/ler/${cat}/${seguinte.id}`) }, 'Seguinte ▶') : null,
    el('button', { class: 'btn claro grande', type: 'button', onclick: () => ir(`#/ler/${cat}`) }, '📋 Ver a lista')));
}

// Anedotas: uma de cada vez, sem repetir até ter visto todas.
async function lerAnedotas() {
  const a = ecra('Anedotas', '#/ler');
  const minhaVez = Symbol('ler');
  ecraAtual = minhaVez;
  const h = await carregarHistorias(a, minhaVez);
  if (!h) return;
  const todas = h.ANEDOTAS;
  const vistas = lidos('anedotas');
  let fila = baralhar(todas.map((_, k) => k).filter(k => !vistas.includes(k)));
  const historico = [];
  let pos = -1;
  const cartao = el('article', { class: 'leitura anedota' });
  const contador = el('p', { class: 'sub centrado' });
  const zonaBotoes = el('div', { class: 'fila-botoes leitura-botoes' });
  function mostrar(k) {
    const an = todas[k];
    if (!vistas.includes(k)) { vistas.push(k); guardar(); }
    limpar(cartao).append(
      el('div', { class: 'leitura-topo' }, el('div', { class: 'etiqueta' }, an.c), botaoOuvir(an.t)),
      el('div', { class: 'leitura-texto poema' }, an.t.split(/\n{2,}/).map(p => el('p', {}, p))));
    contador.textContent = `Já leu ${vistas.length} de ${todas.length} anedotas.`;
    // (o append do navegador escreveria «null»; por isso o «Anterior» só entra quando existe)
    limpar(zonaBotoes).append(...[
      el('button', { class: 'btn verde grande', type: 'button', onclick: outra }, '😄 Outra!'),
      pos > 0 ? el('button', { class: 'btn claro grande', type: 'button', onclick: () => { pos--; mostrar(historico[pos]); } }, '◀ Anterior') : null,
    ].filter(Boolean));
    som.carta();
    // Se a pessoa deslizou para baixo para tocar no botão, volta a mostrar o início da anedota.
    const topo = cartao.getBoundingClientRect().top;
    if (topo < 70) window.scrollTo(0, Math.max(0, topo + window.pageYOffset - 80));
  }
  function outra() {
    calar();
    if (pos < historico.length - 1) { pos++; mostrar(historico[pos]); return; }
    if (!fila.length) { vistas.length = 0; guardar(); fila = baralhar(todas.map((_, k) => k)); aviso('Já leu todas! Vamos recomeçar. 😄', 2200); }
    historico.push(fila.shift());
    pos = historico.length - 1;
    mostrar(historico[pos]);
  }
  a.append(el('h2', { class: 'titulo-seccao' }, '😄 Anedotas'), contador, cartao, zonaBotoes);
  outra();
}

/* ---------- Fotografias: escolha de tema e de pares ---------- */
const nivelDePares = n => (!n || n <= 4 ? 1 : n <= 8 ? 2 : n <= 12 ? 3 : 4);

async function escolherTema(jid) {
  const j = JOGOS[jid];
  const a = ecra(j.nome, '#/fotos');
  a.append(el('div', { class: 'a-carregar' }, 'A preparar as fotografias…'));
  const minhaVez = Symbol('temas');
  ecraAtual = minhaVez;
  let temas;
  try { temas = (await import('./dados/fotos.js')).TEMAS_FOTOS; } catch (e) { mostrarErro(a, e); return; }
  if (ecraAtual !== minhaVez) return;
  limpar(a);
  const fichaTema = t => el('button', { class: 'tema-foto', type: 'button', onclick: () => ir(`#/jogo/${jid}/${t.id}`) },
    el('div', { class: 'capa', 'aria-hidden': 'true' }, t.fotos.slice(0, 2).map(f => el('img', { src: f.f, alt: '', loading: 'lazy', decoding: 'async' }))),
    el('b', {}, `${t.icone} ${t.tema}`),
    el('span', {}, `${t.fotos.length} fotografias`));
  const todos = el('div', { class: 'grelha-temas' }, el('button', { class: 'tema-foto todos', type: 'button', onclick: () => ir(`#/jogo/${jid}/todos`) },
    el('div', { class: 'capa', 'aria-hidden': 'true' }, '🎲'),
    el('b', {}, 'Todos misturados'),
    el('span', {}, `${new Set(temas.flatMap(t => t.fotos.map(f => f.fonte || f.f))).size} fotografias`)));
  // Temas arrumados por grupos (pela ordem de GRUPOS_FOTOS; grupos desconhecidos vão para o fim).
  const nomesGrupos = GRUPOS_FOTOS.map(g => g[0]);
  temas.forEach(t => { if (t.grupo && !nomesGrupos.includes(t.grupo)) nomesGrupos.push(t.grupo); });
  const blocos = [];
  for (const nome of nomesGrupos) {
    const lista = temas.filter(t => t.grupo === nome);
    if (!lista.length) continue;
    const g = GRUPOS_FOTOS.find(x => x[0] === nome);
    blocos.push(el('h3', { class: 'titulo-grupo' }, `${g ? g[1] : '📷'} ${nome}`), el('div', { class: 'grelha-temas' }, lista.map(fichaTema)));
  }
  const semGrupo = temas.filter(t => !t.grupo);
  if (semGrupo.length) blocos.push(el('div', { class: 'grelha-temas' }, semGrupo.map(fichaTema)));
  a.append(
    el('div', { class: 'cabeca-jogo' },
      el('div', { class: 'icone-grande', 'aria-hidden': 'true' }, j.icone),
      el('h2', {}, j.nome),
      el('p', {}, `Escolha um dos ${temas.length} temas.`)),
    jid === 'quizfotos' ? escolhaNivelFotos() : '',
    todos,
    ...blocos,
    el('p', { class: 'nota' }, el('a', { href: '#/creditos' }, 'Créditos das fotografias')));
}
// «Que Fotografia É?»: o nível escolhe-se aqui, uma vez, e vale para todos os temas.
function escolhaNivelFotos() {
  const atual = dados.def.nivelFotos || 1;
  const caixa = el('div', { class: 'segmentos nivel-fotos', role: 'group', 'aria-label': 'Nível' });
  [1, 2, 3, 4].forEach(n => caixa.append(el('button', {
    type: 'button', 'aria-pressed': String(n === atual),
    onclick: e => {
      caixa.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false'));
      e.currentTarget.setAttribute('aria-pressed', 'true');
      dados.def.nivelFotos = n;
      guardar();
    },
  }, `${NIVEIS[n].icone} ${NIVEIS[n].nome}`)));
  return el('div', { class: 'painel-nivel-fotos' }, el('p', { class: 'centrado' }, el('b', {}, 'Escolha o nível e depois o tema:')), caixa);
}
const GRUPOS_FOTOS = [
  ['Futebol e desporto', '⚽'],
  ['Cidades e regiões', '🏙️'],
  ['Monumentos e paisagens', '🏰'],
  ['Natureza e animais', '🌳'],
  ['Comida e sabores', '🍲'],
  ['História, arte e tradições', '🎨'],
  ['Viagens pelo mundo', '✈️'],
];

async function escolherPares(temaId) {
  const a = ecra('Memória de Fotografias', '#/jogo/memfotos');
  const minhaVez = Symbol('pares');
  ecraAtual = minhaVez;
  let temas;
  try { temas = (await import('./dados/fotos.js')).TEMAS_FOTOS; } catch (e) { mostrarErro(a, e); return; }
  if (ecraAtual !== minhaVez) return;
  const t = temas.find(x => x.id === temaId);
  const maximo = t ? t.fotos.length : temas.reduce((n, x) => n + x.fotos.length, 0);
  const titulo = t ? `${t.icone} ${t.tema}` : '🎲 Todos misturados';
  const opcoes = [3, 4, 5, 6, 8, 10, 12, 15].filter(n => n <= maximo);
  a.append(
    el('div', { class: 'cabeca-jogo' },
      el('h2', {}, titulo),
      el('p', {}, 'Quantas fotografias diferentes quer? Menos fotografias, jogo mais rápido.')),
    el('div', { class: 'escolha-pares' }, opcoes.map(n => el('button', {
      class: `btn grande ${n <= 4 ? 'verde' : n <= 8 ? '' : 'laranja'}`, type: 'button',
      onclick: () => ir(`#/jogo/memfotos/${temaId}/${n}`),
    }, String(n), el('small', {}, n > 12 ? `${n * 2} cartas · 🏆 Mestre` : `${n * 2} cartas`)))));
}

function creditos() {
  const a = ecra('Créditos das fotografias', '#/definicoes');
  a.append(el('h2', { class: 'titulo-seccao' }, '📷 Créditos das fotografias'),
    el('p', { class: 'sub' }, 'As fotografias vêm do Wikimedia Commons e têm licenças livres. Obrigado aos seus autores!'));
  const lista = el('div', {}, el('p', {}, 'A carregar…'));
  a.append(lista);
  import('./dados/fotos.js').then(({ TEMAS_FOTOS }) => {
    limpar(lista);
    for (const t of TEMAS_FOTOS) {
      lista.append(el('div', { class: 'painel' }, el('h3', {}, `${t.icone} ${t.tema}`),
        el('ul', { class: 'creditos' }, t.fotos.map(f => el('li', {},
          el('b', {}, f.nome), ` — ${f.autor || 'autor desconhecido'}, ${f.licenca}. `,
          f.fonte ? el('a', { href: f.fonte, target: '_blank', rel: 'noopener' }, 'Ver original') : null)))));
    }
  }).catch(() => { limpar(lista).append(el('p', {}, 'Não foi possível carregar a lista.')); });
}

/* ---------- Encaminhamento ---------- */
function router() {
  const partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  ecraAtual = null;
  if (!partes.length && aplicarAtualizacao()) return;
  if (!partes.length) return inicio();
  const [p0, p1, p2] = partes;
  if (p0 === 'cartas' || p0 === 'cabeca' || p0 === 'fotos' || p0 === 'simples') return seccao(p0);
  if (p0 === 'creditos') return creditos();
  if (p0 === 'pessoas') return ecraPessoas();
  if (p0 === 'ler') {
    if (!p1 || !LER[p1]) return lerInicio();
    if (p1 === 'anedotas') return lerAnedotas();
    return p2 ? lerTexto(p1, decodeURIComponent(p2)) : lerLista(p1);
  }
  if (p0 === 'jogo' && JOGOS[p1] && JOGOS[p1].tema) {
    if (!p2) return escolherTema(p1);
    if (p1 === 'memfotos' && !partes[3]) return escolherPares(p2);
    return jogar(p1, p1 === 'memfotos' ? nivelDePares(Number(partes[3])) : p1 === 'quizfotos' ? (dados.def.nivelFotos || 1) : 1, { tema: p2, pares: Number(partes[3]) || undefined });
  }
  if (p0 === 'treino') return treino();
  if (p0 === 'teste') return teste();
  if (p0 === 'progresso') return progresso();
  if (p0 === 'definicoes') return definicoes();
  if (p0 === 'jogo' && p1 === 'quiz' && p2 === 'tema') {
    const t = TEMAS_QUIZ.find(x => x.id === partes[3]);
    return t ? jogar('quiz', 2, { temaQuiz: t }) : escolherTemaQuiz();
  }
  if (p0 === 'jogo' && p1 === 'quiz' && !p2) return escolherTemaQuiz();
  if (p0 === 'jogo' && p1 === 'quiz' && p2 === 'tudo') {
    return escolherNivel('quiz', { titulo: 'De tudo um pouco', icone: '🎲', voltar: '#/jogo/quiz', ajuda: 'Perguntas misturadas, de todos os temas. Escolha o nível.' });
  }
  if (p0 === 'jogo' && p1 && !p2) return escolherNivel(p1);
  if (p0 === 'jogo' && p1 && p2) return jogar(p1, Number(p2));
  return inicio();
}

window.addEventListener('hashchange', router);
aplicarDefinicoes();
router();

// Modo sem internet: o registo é imediato, mas a descarga das fotografias só começa uns
// segundos depois de a página abrir, para não atrapalhar telemóveis mais fracos.
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  // Quando chega uma versão nova, a página recarrega sozinha no ecrã inicial (nunca a meio de um jogo).
  const tinhaControlador = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!tinhaControlador) return; // primeira visita: esta página já é a versão atual
    atualizacaoPronta = true;
    aplicarAtualizacao();
  });
  // O service worker novo pergunta se esta página sabe atualizar-se sozinha: responde que sim.
  navigator.serviceWorker.addEventListener('message', e => {
    if (e.data && e.data.tipo === 'quem-es' && e.ports && e.ports[0]) e.ports[0].postMessage({ tipo: 'atualizo-me' });
  });
  if (navigator.serviceWorker.startMessages) navigator.serviceWorker.startMessages();
  // Ao voltar ao jogo (aplicação que ficou aberta em segundo plano), procura novidades.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    navigator.serviceWorker.getRegistration().then(r => { if (r) r.update(); }).catch(() => {});
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    navigator.serviceWorker.ready.then(reg => {
      setTimeout(() => { if (reg.active) reg.active.postMessage({ tipo: 'guardar' }); }, 5000);
    }).catch(() => {});
  });
}
