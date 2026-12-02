const express = require('express');
const authController = require('../controllers/authController');
const simulacaoController = require('../controllers/simulacaoController');
const { autenticar } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Cadastra um novo usuário com nome, e-mail e senha
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome, email, senha]
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Leonardo Martins
 *               email:
 *                 type: string
 *                 example: leonardo@email.com
 *               senha:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       201:
 *         description: Usuário criado com sucesso (retorna token JWT e dados do usuário)
 *       409:
 *         description: E-mail já cadastrado
 */
router.post('/auth/register', authController.registrar);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Autentica um usuário utilizando e-mail e senha
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, senha]
 *             properties:
 *               email:
 *                 type: string
 *                 example: leonardo@email.com
 *               senha:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Login realizado com sucesso (retorna token JWT e dados do usuário)
 *       401:
 *         description: E-mail ou senha inválidos
 */
router.post('/auth/login', authController.login);

/**
 * @swagger
 * /auth/google:
 *   post:
 *     summary: Autentica o usuário utilizando o token ID do Google OAuth
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [credential]
 *             properties:
 *               credential:
 *                 type: string
 *                 description: ID Token retornado pelo botão de login do Google
 *     responses:
 *       200:
 *         description: Login realizado com sucesso (retorna token JWT e dados do usuário)
 *       401:
 *         description: Token do Google inválido
 */
router.post('/auth/google', authController.loginGoogle);

/**
 * @swagger
 * /usuarios/perfil:
 *   put:
 *     summary: Atualiza o nome e/ou a foto de perfil do usuário autenticado
 *     tags: [Usuário]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [nome]
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Leonardo Martins Cezarino
 *               foto:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Perfil atualizado com sucesso
 *       400:
 *         description: Dados ou formato de imagem inválidos
 */
router.put('/usuarios/perfil', autenticar, (req, res, next) => {
  upload.single('foto')(req, res, (err) => {
    if (err) {
      const msg =
        err.message === 'FORMATO_INVALIDO'
          ? 'Formato inválido. Envie JPG, PNG, WEBP ou GIF.'
          : 'A imagem deve ter no máximo 5 MB.';
      return res.status(400).json({ error: msg });
    }
    return next();
  });
}, authController.atualizarPerfil);

/**
 * @swagger
 * /cotacoes:
 *   get:
 *     summary: Retorna as cotações atuais de USD, EUR, BTC, CAD, JPY, GBP, AUD, CHF, CNY, SEK e NZD via AwesomeAPI
 *     tags: [Câmbio]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cotações atuais em Reais (BRL)
 */
router.get('/cotacoes', autenticar, simulacaoController.cotacoes);

/**
 * @swagger
 * /recomendacoes-viagem:
 *   get:
 *     summary: Retorna recomendações de destinos internacionais baseadas na moeda selecionada
 *     tags: [Viagens]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: moeda
 *         schema:
 *           type: string
 *           enum: [USD, EUR, BTC, CAD, JPY, GBP, AUD, CHF, CNY, SEK, NZD]
 *         description: Sigla da moeda para filtrar destinos sugeridos
 *     responses:
 *       200:
 *         description: Lista de destinos turísticos recomendados
 */
router.get('/recomendacoes-viagem', autenticar, simulacaoController.recomendacoes);

/**
 * @swagger
 * /simulacoes:
 *   get:
 *     summary: Lista todas as metas/simulações salvas pelo usuário autenticado
 *     tags: [Simulações]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de simulações do usuário
 */
router.get('/simulacoes', autenticar, simulacaoController.listar);

/**
 * @swagger
 * /simulacoes:
 *   post:
 *     summary: Consulta a cotação na AwesomeAPI, converte o valor e salva no banco
 *     tags: [Simulações]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [descricao, moeda, valor_estrangeiro]
 *             properties:
 *               descricao:
 *                 type: string
 *                 example: Viagem para Orlando
 *               moeda:
 *                 type: string
 *                 enum: [USD, EUR, BTC, CAD, JPY, GBP, AUD, CHF, CNY, SEK, NZD]
 *                 example: USD
 *               valor_estrangeiro:
 *                 type: number
 *                 example: 500
 *     responses:
 *       201:
 *         description: Simulação calculada e salva com sucesso
 *       400:
 *         description: Dados inválidos
 */
router.post('/simulacoes', autenticar, simulacaoController.criar);

/**
 * @swagger
 * /simulacoes/{id}:
 *   delete:
 *     summary: Remove uma simulação do usuário pelo ID
 *     tags: [Simulações]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Simulação removida
 *       404:
 *         description: Simulação não encontrada
 */
router.delete('/simulacoes/:id', autenticar, simulacaoController.excluir);

module.exports = router;