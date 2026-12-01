const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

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
      usuario.foto = picture || usuario.foto;
      await usuario.save();
    } else {
      usuario = await Usuario.create({
        nome: name,
        email,
        google_id: sub,
        foto: picture,
      });
    }
  }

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
      foto: usuario.foto,
    },
  };
};

module.exports = { loginComGoogle };