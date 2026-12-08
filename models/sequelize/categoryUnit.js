/**
 * @param {import("sequelize").Sequelize} sequelize
 * @param {typeof import("sequelize").DataTypes} DataTypes
 * @returns {import("sequelize").ModelStatic<import("sequelize").Model>}
 */

module.exports = (sequelize, DataTypes) => {
  const CategoryUnit = sequelize.define(
    "CategoryUnit",
    {
      categoryId: {
        type: DataTypes.STRING(25),
        primaryKey: true,
      },

      unitId: {
        type: DataTypes.STRING(25),
        primaryKey: true,
      },
    },
    {
      tableName: "CategoryUnits",
      timestamps: false,
    }
  );

  return CategoryUnit;
};