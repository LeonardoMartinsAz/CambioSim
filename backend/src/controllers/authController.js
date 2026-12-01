const authService = require('../services/authService');

const loginGoogle = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({ error: 'Credential não enviado' });
    }

    const dados = await authService.loginComGoogle(credential);
    return res.status(200).json(dados);
  } catch (error) {
    console.error('Erro no login Google:', error);
    return res.status(401).json({ error: 'Falha na autenticação com o Google' });
  }
};

module.exports = { loginGoogle };