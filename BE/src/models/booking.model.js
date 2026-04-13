const { DataTypes } = require("sequelize");
const sequelize = require("../configs/db.config");

const Booking = sequelize.define("Booking", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    orderCode: {
        type: DataTypes.STRING(10),
        unique: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    departureId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    fullName: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    quantityPeople: {
        type: DataTypes.INTEGER,
        defaultValue: 1
    },
    totalPrice: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM("pending", "confirmed", "cancelled"),
        defaultValue: "pending"
    },
    phone: {
        type: DataTypes.STRING(15),
        allowNull: false
    },
    email: {
        type: DataTypes.STRING(100)
    },
    address: {
        type: DataTypes.STRING(255)
    }
}, {
    tableName: "booking",
    timestamps: true,
    createdAt: "bookingDate",
    updatedAt: "updatedAt"
});

module.exports = Booking;