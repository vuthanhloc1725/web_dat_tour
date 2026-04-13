const { DataTypes } = require("sequelize");
const sequelize = require("../configs/db.config");

const TourDeparture = sequelize.define("TourDeparture", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    tourId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    startDate: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    endDate: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    availableSlots: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM("open", "close", "completed"),
        defaultValue: "open"
    },
    guideId: {
        type: DataTypes.INTEGER
    },
    deleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    deletedAt: {
        type: DataTypes.DATE
    }
}, {
    tableName: "tourDeparture",
    timestamps: true
});

module.exports = TourDeparture;