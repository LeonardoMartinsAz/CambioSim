const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../instances/mysql');

class Simulacao extends Model {}

Simulacao.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  descricao: {
    type: DataTypes.STRING,
    allowNull: false
  },
  moeda: {
    type: DataTypes.STRING(10),
    allowNull: false
  },
  valor_estrangeiro: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  cotacao: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  valor_brl: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  sequelize,
  modelName: 'Simulacao',
  tableName: 'simulacoes',
  timestamps: true
});

module.exports = Simulacao;