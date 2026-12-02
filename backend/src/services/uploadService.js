const fs = require('fs');
const path = require('path');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

const criarClienteS3 = () => {
  const config = {
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  };

  // Configuração especifica para MinIO ou servidor S3 compativel
  if (process.env.AWS_ENDPOINT) {
    config.endpoint = process.env.AWS_ENDPOINT;
    config.forcePathStyle = true;
  }

  return new S3Client(config);
};

const enviarParaS3 = async (file, nomeArquivo) => {
  const s3 = criarClienteS3();
  const bucket = process.env.AWS_BUCKET_NAME;
  const region = process.env.AWS_REGION || 'us-east-1';

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: nomeArquivo,
      Body: file.buffer,
      ContentType: file.mimetype,
    })
  );

  // Para montar a URL publica (MinIO/servidor próprio vs AWS S3 padrão)
  if (process.env.AWS_ENDPOINT) {
    const endpointLimpo = process.env.AWS_ENDPOINT.replace(/\/$/, '');
    return `${endpointLimpo}/${bucket}/${nomeArquivo}`;
  }

  return `https://${bucket}.s3.${region}.amazonaws.com/${nomeArquivo}`;
};

const salvarLocal = async (file, nomeArquivo) => {
  const pastaUploads = path.resolve(__dirname, '..', '..', 'uploads');

  if (!fs.existsSync(pastaUploads)) {
    fs.mkdirSync(pastaUploads, { recursive: true });
  }

  const caminhoCompleto = path.join(pastaUploads, nomeArquivo);
  await fs.promises.writeFile(caminhoCompleto, file.buffer);

  const baseUrl = process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;
  return `${baseUrl}/uploads/${nomeArquivo}`;
};

const salvarFotoPerfil = async (file) => {
  const nomeLimpo = file.originalname.replace(/\s+/g, '_');
  const nomeArquivo = `${Date.now()}-${nomeLimpo}`;

  if (process.env.STORAGE_DRIVER === 's3') {
    return await enviarParaS3(file, nomeArquivo);
  }

  return await salvarLocal(file, nomeArquivo);
};


module.exports = { salvarFotoPerfil };