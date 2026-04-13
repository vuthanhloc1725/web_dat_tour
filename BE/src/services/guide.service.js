const { Op } = require("sequelize");
const { Booking, TourDeparture, Tour } = require("../models/index.model");

const getUpcomingTour = async (page, limit, guideId) => {
    const offset = (page - 1) * limit;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { count, rows: tours } = await TourDeparture.findAndCountAll({
        where: {
            guideId: guideId,
            startDate: { [Op.gte]: today }
        },
        limit: parseInt(limit),
        offset: parseInt(offset),
        include: [
            {
                model: Tour,
                attributes: ["tourName", "destination", "durationDays", "nights", "image"]
            }
        ]

    });
    return {
        totalTour: count,
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        tours: tours
    };
};

const getTourLed = async (page, limit, guideId) => {
    const offset = (page - 1) * limit;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { count, rows: tours } = await TourDeparture.findAndCountAll({
        where: {
            guideId: guideId,
            status: "completed",
            endDate: { [Op.lt]: today }
        },
        limit: parseInt(limit),
        offset: parseInt(offset),
        include: [
            {
                model: Tour,
                attributes: ["tourName", "destination", "durationDays", "nights", "image"]
            }
        ]
    });
    return {
        totalTour: count,
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        tours: tours
    };
}

const getClients = async (departureId) => {
    const clientList = Booking.findAll({
        where: {
            departureId: departureId
        },
        attributes: ["fullName", "quantityPeople", "phone"]
    });
    return clientList;
}

module.exports = { getUpcomingTour, getTourLed, getClients };