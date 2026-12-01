const express = require('express');
const authController = require('../controllers/authController');
const simulacaoController = require('../controllers/simulacaoController');
const { autenticar } = require('../middlewares/authMiddleware');

const router = express.Router();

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
 * /cotacoes:
 *   get:
 *     summary: Retorna as cotações atuais de USD, EUR e BTC via AwesomeAPI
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
 *                 enum: [USD, EUR, BTC]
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