const { DataTypes } = require("sequelize");
const sequelize = require("../configs/db.config");

const Tour = sequelize.define("Tour", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    tourName: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true
    },
    destination: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    durationDays: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    nights: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 0
    },
    price: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM("active", "inactive"),
        defaultValue: "active"
    },
    image: {
        type: DataTypes.STRING(400)
    },
    description: {
        type: DataTypes.TEXT("long")
    },
    schedule: {
        type: DataTypes.TEXT("long")
    },
    maxPeople: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    departurePlace: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    include: {
        type: DataTypes.TEXT("long")
    },
    vip: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    deleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    deletedAt: {
        type: DataTypes.DATE
    }
}, {
    tableName: "tour",
    timestamps: true // tu dong quan ly creatAt và updateAt
});

module.exports = Tour;