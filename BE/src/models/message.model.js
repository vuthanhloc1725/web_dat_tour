const { DataTypes } = require("sequelize");
const sequelize = require("../configs/db.config");

const Message = sequelize.define("Message", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    fullName: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    email: {
        type: DataTypes.STRING(100)
    },
    phone: {
        type: DataTypes.STRING(15),
        allowNull: false
    },
    subject: {
        type: DataTypes.STRING(300),
        allowNull: false
    },
    content: {
        type: DataTypes.TEXT("long")
    },
    status: {
        type: DataTypes.ENUM("pending", "replied"),
        defaultValue: "pending"
    }
}, {
    tableName: "message",
    timestamps: true,
    updatedAt: false
});

module.exports = Message;