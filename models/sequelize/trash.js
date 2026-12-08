const { generateId } = require("../../utils/helpers");

/**
 * @param {import("sequelize").Sequelize} sequelize
 * @param {typeof import("sequelize").DataTypes} DataTypes
 * @returns {import("sequelize").ModelStatic<import("sequelize").Model>}
 */
module.exports = (sequelize, DataTypes) => {
  const Trash = sequelize.define(
    "Trash",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        defaultValue: generateId
      },

      title: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
  
      categoryId: {
        type: DataTypes.STRING(25),
        allowNull: false,
      },

      imagePath: {
        type: DataTypes.STRING(2048),
        allowNull: false
      },
      
      initial_quantity: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      
      quantity: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      
      unit: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },

      initial_valuation: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },

      valuation: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      
      location: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      
      discoveryContext: {
        type: DataTypes.STRING(255),
        allowNull: false
      },

      // Internal Properties
      sellerId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      parent: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      
      status: {
        type: DataTypes.ENUM(
          "draft",
          "active", 
          "inactive", 
          "owned",
          "resale",
          "withdrawn",
          "retired"
        ),
        allowNull: false,
        defaultValue: "draft",
      },
    },
    {
      tableName: "Trash",
      timestamps: true,
    }
  );

  return Trash;
};
