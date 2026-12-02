const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const Usuario = require('../models/Usuario');
const { salvarFotoPerfil } = require('./uploadService');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const FOTO_PADRAO = 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y';

const gerarRespostaAuth = (usuario) => {
  const token = jwt.sign(
    { id: usuario.id, email: usuario.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );

  return {
    token,
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      foto: usuario.foto || FOTO_PADRAO,
    },
  };
};

const registrar = async ({ nome, email, senha }) => {
  const emailNormalizado = email.trim().toLowerCase();
  const existente = await Usuario.findOne({ where: { email: emailNormalizado } });

  if (existente) {
    throw new Error('EMAIL_JA_CADASTRADO');
  }

  const senhaHash = await bcrypt.hash(senha, 10);

  const usuario = await Usuario.create({
    nome: nome.trim(),
    email: emailNormalizado,
    senha: senhaHash,
    foto: FOTO_PADRAO,
  });

  return gerarRespostaAuth(usuario);
};

const login = async ({ email, senha }) => {
  const emailNormalizado = email.trim().toLowerCase();
  const usuario = await Usuario.findOne({ where: { email: emailNormalizado } });

  if (!usuario || !usuario.senha) {
    throw new Error('CREDENCIAIS_INVALIDAS');
  }

  const senhaValida = await bcrypt.compare(senha, usuario.senha);

  if (!senhaValida) {
    throw new Error('CREDENCIAIS_INVALIDAS');
  }

  return gerarRespostaAuth(usuario);
};

const loginComGoogle = async (credential) => {
  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  const { sub, email, name, email_verified, picture } = payload;

  if (!email_verified) {
    throw new Error('EMAIL_NAO_VERIFICADO');
  }

  let usuario = await Usuario.findOne({ where: { google_id: sub } });

  if (!usuario) {
    usuario = await Usuario.findOne({ where: { email } });

    if (usuario) {
      usuario.google_id = sub;
      if (!usuario.foto || usuario.foto === FOTO_PADRAO) {
        usuario.foto = picture || FOTO_PADRAO;
      }
      await usuario.save();
    } else {
      usuario = await Usuario.create({
        nome: name,
        email,
        google_id: sub,
        foto: picture || FOTO_PADRAO,
      });
    }
  }

  return gerarRespostaAuth(usuario);
};

const atualizarPerfil = async ({ usuarioId, nome, arquivoFoto }) => {
  const usuario = await Usuario.findByPk(usuarioId);

  if (!usuario) {
    throw new Error('USUARIO_NAO_ENCONTRADO');
  }

  if (nome && nome.trim()) {
    usuario.nome = nome.trim();
  }

  if (arquivoFoto) {
    const urlFoto = await salvarFotoPerfil(arquivoFoto);
    usuario.foto = urlFoto;
  }

  await usuario.save();

  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    foto: usuario.foto || FOTO_PADRAO,
  };
};

module.exports = { registrar, login, loginComGoogle, atualizarPerfil };