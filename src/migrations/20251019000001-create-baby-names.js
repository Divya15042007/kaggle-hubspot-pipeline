'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('baby_names', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      sex: {
        type: Sequelize.ENUM('M', 'F'),
        allowNull: false
      },
      synced_to_hubspot: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false
      },
      hubspot_contact_id: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // Add indexes for better query performance
    await queryInterface.addIndex('baby_names', ['name']);
    await queryInterface.addIndex('baby_names', ['sex']);
    await queryInterface.addIndex('baby_names', ['synced_to_hubspot']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('baby_names');
  }
};
