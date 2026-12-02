const authService = require('../services/authService');

const registrar = async (req, res) => {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ error: 'Preencha nome, e-mail e senha' });
    }

    if (senha.length < 6) {
      return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres' });
    }

    const dados = await authService.registrar({ nome, email, senha });
    return res.status(201).json(dados);
  } catch (error) {
    if (error.message === 'EMAIL_JA_CADASTRADO') {
      return res.status(409).json({ error: 'Este e-mail já está cadastrado' });
    }
    console.error('Erro no cadastro:', error);
    return res.status(500).json({ error: 'Erro ao cadastrar usuário' });
  }
};

const login = async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ error: 'Informe e-mail e senha' });
    }

    const dados = await authService.login({ email, senha });
    return res.status(200).json(dados);
  } catch (error) {
    if (error.message === 'CREDENCIAIS_INVALIDAS') {
      return res.status(401).json({ error: 'E-mail ou senha inválidos' });
    }
    console.error('Erro no login:', error);
    return res.status(500).json({ error: 'Erro ao realizar login' });
  }
};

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

const atualizarPerfil = async (req, res) => {
  try {
    const { nome } = req.body;

    if (!nome || !nome.trim()) {
      return res.status(400).json({ error: 'O nome não pode ficar em branco' });
    }

    const usuarioAtualizado = await authService.atualizarPerfil({
      usuarioId: req.usuario.id,
      nome,
      arquivoFoto: req.file,
    });

    return res.status(200).json({ usuario: usuarioAtualizado });
  } catch (error) {
    if (error.message === 'USUARIO_NAO_ENCONTRADO') {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    console.error('Erro ao atualizar perfil:', error);
    return res.status(500).json({ error: 'Erro ao atualizar perfil' });
  }
};

module.exports = { registrar, login, loginGoogle, atualizarPerfil };