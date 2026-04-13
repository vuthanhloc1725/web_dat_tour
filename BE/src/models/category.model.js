const { DataTypes } = require("sequelize");
const sequelize = require("../configs/db.config");
const Category = sequelize.define("Category", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    slug: {
        type: DataTypes.STRING(100),
        unique: true
    }
}, {
    tableName: "category",
    timestamps: true
});
module.exports = Category;