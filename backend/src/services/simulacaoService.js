const Simulacao = require('../models/Simulacao');

const MOEDAS_PERMITIDAS = ['USD', 'EUR', 'BTC'];

const obterCotacoesAtuais = async () => {
  const url = 'https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL,BTC-BRL';
  const resposta = await fetch(url);

  if (!resposta.ok) {
    throw new Error('Falha ao consultar AwesomeAPI');
  }

  const dados = await resposta.json();

  return {
    USD: parseFloat(dados.USDBRL.bid),
    EUR: parseFloat(dados.EURBRL.bid),
    BTC: parseFloat(dados.BTCBRL.bid),
    atualizado_em: dados.USDBRL.create_date,
  };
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
  criarSimulacao,
  listarPorUsuario,
  excluirSimulacao,
};