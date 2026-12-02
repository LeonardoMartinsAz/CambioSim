const simulacaoService = require('../services/simulacaoService');

const cotacoes = async (req, res) => {
  try {
    const dados = await simulacaoService.obterCotacoesAtuais();
    return res.status(200).json(dados);
  } catch (error) {
    console.error('Erro ao buscar cotações:', error);
    return res.status(502).json({ error: 'Erro ao consultar cotações externas' });
  }
};

const recomendacoes = async (req, res) => {
  try {
    const moeda = req.query.moeda || 'USD';
    const dados = await simulacaoService.obterRecomendacoesViagem(moeda);
    return res.status(200).json(dados);
  } catch (error) {
    console.error('Erro ao buscar recomendações de viagem:', error);
    return res.status(502).json({ error: 'Erro ao consultar recomendações de viagem' });
  }
};

const criar = async (req, res) => {
  try {
    const { descricao, moeda, valor_estrangeiro } = req.body;

    if (!descricao || !moeda || !valor_estrangeiro) {
      return res.status(400).json({ error: 'Preencha descricao, moeda e valor_estrangeiro' });
    }

    const simulacao = await simulacaoService.criarSimulacao({
      descricao,
      moeda,
      valor_estrangeiro,
      usuario_id: req.usuario.id,
    });

    return res.status(201).json(simulacao);
  } catch (error) {
    if (error.message === 'MOEDA_INVALIDA') {
      return res.status(400).json({
        error: 'Moeda inválida. Use USD, EUR, BTC, CAD, JPY, GBP, AUD, CHF, CNY, SEK ou NZD',
      });
    }
    console.error('Erro ao criar simulação:', error);
    return res.status(500).json({ error: 'Erro ao salvar simulação' });
  }
};

const listar = async (req, res) => {
  try {
    const lista = await simulacaoService.listarPorUsuario(req.usuario.id);
    return res.status(200).json(lista);
  } catch (error) {
    console.error('Erro ao listar simulações:', error);
    return res.status(500).json({ error: 'Erro ao buscar simulações' });
  }
};

const excluir = async (req, res) => {
  try {
    await simulacaoService.excluirSimulacao(req.params.id, req.usuario.id);
    return res.status(204).send();
  } catch (error) {
    if (error.message === 'SIMULACAO_NAO_ENCONTRADA') {
      return res.status(404).json({ error: 'Simulação não encontrada' });
    }
    console.error('Erro ao excluir simulação:', error);
    return res.status(500).json({ error: 'Erro ao excluir simulação' });
  }
};

module.exports = { cotacoes, recomendacoes, criar, listar, excluir };