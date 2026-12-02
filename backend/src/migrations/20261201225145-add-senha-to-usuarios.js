'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('usuarios', 'senha', {
      type: Sequelize.STRING,
      allowNull: true,
      after: 'email',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('usuarios', 'senha');
  },
};