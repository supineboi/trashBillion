/**
 * @param {import("sequelize").Sequelize} sequelize
 * @param {typeof import("sequelize").DataTypes} DataTypes
 * @returns {import("sequelize").ModelStatic<import("sequelize").Model>}
 */

module.exports = (sequelize, DataTypes) => {
  const Category = sequelize.define(
    "Category",
    {
      _id: {
        type: DataTypes.STRING(25),
        primaryKey: true,
      },

      name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },

      description: {
         type: DataTypes.STRING(250),
         allowNull: false
      },

      icon: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },
    },
    {
      tableName: "Categories",
      timestamps: true,
    }
  );

  return Category;
};
