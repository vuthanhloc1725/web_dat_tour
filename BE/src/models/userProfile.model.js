const { DataTypes } = require("sequelize");
const sequelize = require("../configs/db.config");

const UserProfile = sequelize.define("UserProfile", {
    userId: {
        type: DataTypes.INTEGER,
        primaryKey: true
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
    address: {
        type: DataTypes.STRING(255)
    },
    avatar: {
        type: DataTypes.STRING(400)
    }
}, {
    tableName: "userProfile",
    timestamps: false
});

module.exports = UserProfile;