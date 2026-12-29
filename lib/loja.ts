export const loja = {
  nome: "Bloom 3D Studio",
  url: "https://bloom3dstudio.com.br",
  whatsapp: "5591992913694",
  whatsappExibicao: "(91) 99291-3694",
  instagram: "https://www.instagram.com/bloom_3dstudio",
  instagramUser: "@bloom_3dstudio",
  regiao: "Pará: Abaetetuba e Belém",
  cidades: "Abaetetuba e Belém, PA",
  fotoEstudio: "/contato/estudio.webp",
  envio: "Enviamos para todo o Brasil",
  prazo: "7 a 15 dias",
  pagamentos: ["Pix", "Cartão de crédito"],
};

export type FotoReal = { arquivo: string; titulo: string; universo: string; post: string };

const IG = "https://www.instagram.com/bloom_3dstudio/";

export const vitrine = [
  { id: "db-033", par: "db-037", nome: "Freeza", fundo: "Freeza", imagem: "/hero/frieza.webp", largura: 620, altura: 1226, cor: "#b26cff" },
  { id: "nar-152", par: "nar-013", nome: "Obito Uchiha", fundo: "Obito", imagem: "/hero/obito.webp", largura: 890, altura: 1300, cor: "#ef4f6b" },
  { id: "dc-001", par: "dc-031", nome: "Mulher-Maravilha", fundo: "Diana", imagem: "/hero/diana.webp", largura: 579, altura: 905, cor: "#f2b544" },
  { id: "mar-020", par: "mar-021", nome: "Capitão América", fundo: "Rogers", imagem: "/hero/capitao.webp", largura: 566, altura: 1300, cor: "#4f8dff" },
  { id: "zel-009", par: "mro-001", nome: "Link", fundo: "Link", imagem: "/hero/link.webp", largura: 845, altura: 1168, cor: "#3fc1ff" },
  { id: "tlou-003", par: "tlou-001", nome: "Joel", fundo: "Joel", imagem: "/hero/joel.webp", largura: 558, altura: 1085, cor: "#5fd08a" },
];

export const fotosReais: FotoReal[] = [
  { arquivo: "malenia", titulo: "Malenia", universo: "Elden Ring", post: IG + "reel/De-ldxEBux4/" },
  { arquivo: "leon-re4", titulo: "Leon S. Kennedy", universo: "Resident Evil 4", post: IG + "p/DgWKR3fFR2S/" },
  { arquivo: "chainsaw-man", titulo: "Chainsaw Man", universo: "Chainsaw Man", post: IG + "reel/Daaaslchy6E/" },
  { arquivo: "lara-croft", titulo: "Lara Croft", universo: "Tomb Raider", post: IG + "reel/Df-sdp3PqTo/" },
  { arquivo: "invincible", titulo: "Invincible", universo: "Invincible", post: IG + "p/DhL0N3fEfvk/" },
  { arquivo: "power", titulo: "Power", universo: "Chainsaw Man", post: IG + "reel/DaaYVrdM8fn/" },
  { arquivo: "dante", titulo: "Dante", universo: "Devil May Cry", post: IG + "reel/DZQzwUhvbdB/" },
  { arquivo: "leon-kennedy", titulo: "Leon S. Kennedy", universo: "Resident Evil 4", post: IG + "reel/DdNWhVmvUp2/" },
  { arquivo: "jaspion", titulo: "Jaspion", universo: "Tokusatsu", post: IG + "reel/DgyUtLNhWMl/" },
  { arquivo: "golden-freddy", titulo: "Golden Freddy", universo: "Five Nights at Freddy's", post: IG + "reel/Dgh0PXhRgU1/" },
];

export const etapasFabricacao = [
  { icone: "arquivo", titulo: "Arquivo 3D", texto: "Tudo começa no modelo digital da figure. Ajustamos tamanho, base e detalhes, e personalizamos quando você pede." },
  { icone: "camadas", titulo: "Fatiamento e suportes", texto: "O modelo é dividido em milhares de camadas finas e recebe os suportes que seguram cada parte durante a impressão." },
  { icone: "impressora", titulo: "Impressão em resina", texto: "A impressora forma a peça camada por camada, com a definição que a resina permite: rosto, cabelo e textura ficam nítidos." },
  { icone: "cura", titulo: "Lavagem e cura UV", texto: "Lavamos o excesso de resina com álcool e levamos à máquina de cura UV para a peça ficar firme e resistente." },
  { icone: "lixa", titulo: "Acabamento", texto: "Tiramos os suportes, lixamos as marcas, colamos as partes e preparamos a superfície para a tinta." },
  { icone: "pincel", titulo: "Pintura à mão", texto: "Primer, cores, sombras e detalhes no pincel. Depois, a peça é embalada com proteção e enviada para você." },
] as const;

export function whatsappLink(mensagem = "Olá! Vim pelo site da Bloom 3D Studio e quero saber mais sobre as figures.") {
  return `https://wa.me/${loja.whatsapp}?text=${encodeURIComponent(mensagem)}`;
}

export function formatarPreco(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

export type Colecao = {
  id: string;
  titulo: string;
  curto: string;
  descricao: string;
  imagem: string;
  palavra: string;
  figura: string;
};

export const colecoes: Colecao[] = [
  {
    id: "naruto",
    titulo: "Naruto",
    curto: "Naruto",
    descricao: "Uma coleção completa de personagens, vilões e combinações do universo Naruto.",
    imagem: "/colecoes/naruto.webp",
    palavra: "Naruto",
    figura: "Naruto Uzumaki",
  },
  {
    id: "jjk-demon-slayer-one-piece",
    titulo: "Jujutsu Kaisen · Demon Slayer · One Piece",
    curto: "JJK · Demon Slayer · One Piece",
    descricao: "Três universos em um catálogo especial, com peças pintadas à mão e acabamento premium.",
    imagem: "/colecoes/jjk-demon-slayer-one-piece.webp",
    palavra: "Shonen",
    figura: "Kyojuro Rengoku",
  },
  {
    id: "dragon-ball",
    titulo: "Dragon Ball",
    curto: "Dragon Ball",
    descricao: "Heróis, androides e grandes batalhas do universo Dragon Ball em figures de alto detalhe.",
    imagem: "/colecoes/dragon-ball.webp",
    palavra: "Saiyajin",
    figura: "Gogeta SSJ4",
  },
  {
    id: "marvel-dc",
    titulo: "Marvel · DC",
    curto: "Marvel · DC",
    descricao: "Heróis, vilões e simbiontes dos universos Marvel e DC em figures de alto detalhe.",
    imagem: "/colecoes/marvel-dc.webp",
    palavra: "Heróis",
    figura: "Wolverine",
  },
  {
    id: "games",
    titulo: "Games",
    curto: "Games",
    descricao: "God of War, Resident Evil, Zelda, Mario, Elden Ring, Street Fighter e outras grandes franquias dos jogos.",
    imagem: "/colecoes/games.webp",
    palavra: "Games",
    figura: "Kratos",
  },
  {
    id: "anime",
    titulo: "Animes",
    curto: "Animes",
    descricao: "Ataque dos Titãs, Hunter x Hunter, Fullmetal Alchemist, JoJo, Berserk e outros animes.",
    imagem: "/colecoes/anime.webp",
    palavra: "Animes",
    figura: "Kurapika",
  },
  {
    id: "filmes-series",
    titulo: "Filmes e Séries",
    curto: "Filmes e Séries",
    descricao: "Disney, Looney Tunes, Scooby-Doo, Indiana Jones, Star Wars, The Boys, terror e outros clássicos do cinema, da TV e dos desenhos.",
    imagem: "/colecoes/filmes-series.webp",
    palavra: "Cinema",
    figura: "Indiana Jones",
  },
];

export function colecaoPorId(id: string) {
  return colecoes.find((c) => c.id === id);
}
