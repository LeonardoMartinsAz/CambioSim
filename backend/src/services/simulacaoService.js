const Simulacao = require('../models/Simulacao');

const MOEDAS_PERMITIDAS = [
  'USD',
  'EUR',
  'BTC',
  'CAD',
  'JPY',
  'GBP',
  'AUD',
  'CHF',
  'CNY',
  'SEK',
  'NZD',
];

const DESTINOS_POR_MOEDA = {
  USD: [
    { cidade: 'Orlando', tituloWiki: 'Orlando_(Flórida)', paisCodigo: 'US', destaque: 'Parques temáticos e compras' },
    { cidade: 'Nova York', tituloWiki: 'Nova_Iorque', paisCodigo: 'US', destaque: 'Cultura, gastronomia e negócios' },
  ],
  EUR: [
    { cidade: 'Paris', tituloWiki: 'Paris', paisCodigo: 'FR', destaque: 'Arte, arquitetura e gastronomia' },
    { cidade: 'Lisboa', tituloWiki: 'Lisboa', paisCodigo: 'PT', destaque: 'História, clima ameno e idioma português' },
  ],
  BTC: [
    { cidade: 'San Salvador', tituloWiki: 'San_Salvador', paisCodigo: 'SV', destaque: 'Primeiro país a adotar Bitcoin como moeda legal' },
    { cidade: 'Zurique', tituloWiki: 'Zurique', paisCodigo: 'CH', destaque: 'Hub financeiro global e inovação cripto' },
  ],
  CAD: [
    { cidade: 'Toronto', tituloWiki: 'Toronto', paisCodigo: 'CA', destaque: 'Intercâmbio, tecnologia e qualidade de vida' },
    { cidade: 'Vancouver', tituloWiki: 'Vancouver', paisCodigo: 'CA', destaque: 'Natureza, montanhas e litoral' },
  ],
  JPY: [
    { cidade: 'Tóquio', tituloWiki: 'Tóquio', paisCodigo: 'JP', destaque: 'Tecnologia, cultura pop e culinária' },
    { cidade: 'Quioto', tituloWiki: 'Quioto', paisCodigo: 'JP', destaque: 'Templos tradicionais e jardins históricos' },
  ],
  GBP: [
    { cidade: 'Londres', tituloWiki: 'Londres', paisCodigo: 'GB', destaque: 'Museus gratuitos e pontos históricos' },
    { cidade: 'Edimburgo', tituloWiki: 'Edimburgo', paisCodigo: 'GB', destaque: 'Castelos medievais e festivais culturais' },
  ],
  AUD: [
    { cidade: 'Sydney', tituloWiki: 'Sydney', paisCodigo: 'AU', destaque: 'Praias, intercâmbio e Opera House' },
    { cidade: 'Melbourne', tituloWiki: 'Melbourne', paisCodigo: 'AU', destaque: 'Arte urbana, cafés e eventos esportivos' },
  ],
  CHF: [
    { cidade: 'Genebra', tituloWiki: 'Genebra', paisCodigo: 'CH', destaque: 'Lago Léman, diplomacia e relojoaria' },
    { cidade: 'Lucerna', tituloWiki: 'Lucerna', paisCodigo: 'CH', destaque: 'Alpes suíços e arquitetura medieval' },
  ],
  CNY: [
    { cidade: 'Pequim', tituloWiki: 'Pequim', paisCodigo: 'CN', destaque: 'Grande Muralha e patrimônio imperial' },
    { cidade: 'Xangai', tituloWiki: 'Xangai', paisCodigo: 'CN', destaque: 'Arranha-céus futuristas e centro financeiro' },
  ],
  SEK: [
    { cidade: 'Estocolmo', tituloWiki: 'Estocolmo', paisCodigo: 'SE', destaque: 'Design escandinavo, ilhas e inovação' },
    { cidade: 'Gotemburgo', tituloWiki: 'Gotemburgo', paisCodigo: 'SE', destaque: 'Canais históricos e gastronomia costeira' },
  ],
  NZD: [
    { cidade: 'Auckland', tituloWiki: 'Auckland', paisCodigo: 'NZ', destaque: 'Vela, vulcões adormecidos e intercâmbio' },
    { cidade: 'Queenstown', tituloWiki: 'Queenstown_(Nova_Zelândia)', paisCodigo: 'NZ', destaque: 'Esportes de aventura e paisagens alpinas' },
  ],
};

const obterCotacoesAtuais = async () => {
  const pares = MOEDAS_PERMITIDAS.map((m) => `${m}-BRL`).join(',');
  const url = `https://economia.awesomeapi.com.br/json/last/${pares}`;
  const resposta = await fetch(url);

  if (!resposta.ok) {
    throw new Error('Falha ao consultar AwesomeAPI');
  }

  const dados = await resposta.json();
  const cotacoes = {
    atualizado_em: dados.USDBRL?.create_date || new Date().toISOString(),
  };

  for (const sigla of MOEDAS_PERMITIDAS) {
    const chave = `${sigla}BRL`;
    if (dados[chave]) {
      cotacoes[sigla] = parseFloat(dados[chave].bid);
    }
  }

  return cotacoes;
};

const obterRecomendacoesViagem = async (moeda = 'USD') => {
  const moedaFormatada = moeda.toUpperCase();
  const listaDestinos = DESTINOS_POR_MOEDA[moedaFormatada] || DESTINOS_POR_MOEDA.USD;

  const resultados = await Promise.all(
    listaDestinos.map(async (item) => {
      try {
        const [resWiki, resPais] = await Promise.all([
          fetch(`https://pt.wikipedia.org/api/rest_v1/page/summary/${item.tituloWiki}`, {
            headers: { 'User-Agent': 'CambioSimApp/1.0' },
          }),
          fetch(`https://restcountries.com/v3.1/alpha/${item.paisCodigo}`),
        ]);

        const wiki = resWiki.ok ? await resWiki.json() : {};
        const paisDados = resPais.ok ? await resPais.json() : [];
        const pais = paisDados[0] || {};

        return {
          cidade: item.cidade,
          pais: pais.translations?.por?.common || pais.name?.common || item.paisCodigo,
          bandeira: pais.flags?.png || '',
          capital: pais.capital?.[0] || '',
          destaque: item.destaque,
          resumo: wiki.extract || `Destino internacional recomendado para planejamento em ${moedaFormatada}.`,
          imagem:
            wiki.thumbnail?.source ||
            'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&q=80',
          linkGuia:
            wiki.content_urls?.desktop?.page || `https://pt.wikipedia.org/wiki/${item.tituloWiki}`,
        };
      } catch {
        return {
          cidade: item.cidade,
          pais: item.paisCodigo,
          bandeira: '',
          capital: '',
          destaque: item.destaque,
          resumo: `Planeje sua reserva em ${moedaFormatada} para conhecer ${item.cidade}.`,
          imagem: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&q=80',
          linkGuia: `https://pt.wikipedia.org/wiki/${item.tituloWiki}`,
        };
      }
    })
  );

  return resultados;
};

const criarSimulacao = async ({ descricao, moeda, valor_estrangeiro, usuario_id }) => {
  const moedaFormatada = moeda.toUpperCase();

  if (!MOEDAS_PERMITIDAS.includes(moedaFormatada)) {
    throw new Error('MOEDA_INVALIDA');
  }

  const url = `https://economia.awesomeapi.com.br/json/last/${moedaFormatada}-BRL`;
  const resposta = await fetch(url);
  const dados = await resposta.json();

  const chave = `${moedaFormatada}BRL`;
  const cotacao = parseFloat(dados[chave].bid);
  const valor_brl = Number((parseFloat(valor_estrangeiro) * cotacao).toFixed(2));

  return await Simulacao.create({
    descricao,
    moeda: moedaFormatada,
    valor_estrangeiro: parseFloat(valor_estrangeiro),
    cotacao,
    valor_brl,
    usuario_id,
  });
};

const listarPorUsuario = async (usuario_id) => {
  return await Simulacao.findAll({
    where: { usuario_id },
    order: [['createdAt', 'DESC']],
  });
};

const excluirSimulacao = async (id, usuario_id) => {
  const removidos = await Simulacao.destroy({
    where: { id, usuario_id },
  });

  if (!removidos) {
    throw new Error('SIMULACAO_NAO_ENCONTRADA');
  }
};

module.exports = {
  obterCotacoesAtuais,
  obterRecomendacoesViagem,
  criarSimulacao,
  listarPorUsuario,
  excluirSimulacao,
};