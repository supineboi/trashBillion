/**
 * @param {import("sequelize").Sequelize} sequelize
 * @param {typeof import("sequelize").DataTypes} DataTypes
 * @returns {import("sequelize").ModelStatic<import("sequelize").Model>}
 */

module.exports = (sequelize, DataTypes) => {
  const Unit = sequelize.define(
    "Unit",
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
         type: DataTypes.STRING(100),
         allowNull: false
      },

      allowsFraction: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
      },
    },
    {
      tableName: "Units",
      timestamps: true,
    }
  );

  return Unit;
};
