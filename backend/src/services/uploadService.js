const fs = require('fs');
const path = require('path');

const salvarFotoPerfil = async (file) => {
  const pastaUploads = path.resolve(__dirname, '..', '..', 'uploads');

  if (!fs.existsSync(pastaUploads)) {
    fs.mkdirSync(pastaUploads, { recursive: true });
  }

  const nomeLimpo = file.originalname.replace(/\s+/g, '_');
  const nomeArquivo = `${Date.now()}-${nomeLimpo}`;
  const caminhoCompleto = path.join(pastaUploads, nomeArquivo);

  await fs.promises.writeFile(caminhoCompleto, file.buffer);

  const baseUrl = process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;
  return `${baseUrl}/uploads/${nomeArquivo}`;
};

module.exports = { salvarFotoPerfil };