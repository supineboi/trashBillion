const { generateId } = require("../../utils/helpers");

/**
 * @param {import("sequelize").Sequelize} sequelize
 * @param {typeof import("sequelize").DataTypes} DataTypes
 * @returns {import("sequelize").ModelStatic<import("sequelize").Model>}
 */
module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        defaultValue: generateId
      },

      firstName: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },

      lastName: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },

      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true,
        },
      },

      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      resetPasswordToken: {
          type: DataTypes.STRING(64),
          allowNull: true
      },

      resetPasswordExpires: {
          type: DataTypes.DATE,
          allowNull: true
      }
    },
    {
      tableName: "Users",
      timestamps: true,
    }
  );

  return User;
};
