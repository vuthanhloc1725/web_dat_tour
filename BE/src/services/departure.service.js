const { Op } = require("sequelize");
const { Tour, TourDeparture, User, UserProfile } = require("../models/index.model");
const sequelize = require("../configs/db.config");


const getDepartures = async (page = 1, limit = 9, tourId) => {

    const offset = (page - 1) * limit;

    const where = {
        deleted: false,
    };
    if (tourId) {
        where.tourId = tourId;
    }


    const { rows, count } = await TourDeparture.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        include: [
            {
                model: Tour,
                attributes: ["id", "tourName", "durationDays", "nights"]
            }
        ]
    });

    return {
        totalDeparture: count,
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),

        departures: rows
    };
};

const getAllDepartures = async (page = 1, limit = 9, tourId) => {

    const offset = (page - 1) * limit;

    const where = {
        tourId: tourId
    }

    const { count, rows: departures } = await TourDeparture.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset)
    })

    return {
        totalDeparture: count,
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),

        departures: departures
    }
};

const getADeparture = async (id) => {
    const departure = await TourDeparture.findOne({
        where: { id },
        include: [{
            model: User,
            attributes: ["username"],
            include: [{
                model: UserProfile,
                attributes: ["fullName"]
            }]
        }]
    });
    return departure;
};
const createDeparture = async (data) => {
    const t = await sequelize.transaction();

    try {

        const tour = await Tour.findByPk(data.tourId, { transaction: t });
        if (!tour) throw new Error("Khong tim thay Tour");

        const startDate = new Date(data.startDate);

        const durationDays = tour.durationDays;
        const nights = tour.nights;
        const availableSlots = tour.maxPeople;

        const endDate = new Date(startDate);

        let daysToAdd = durationDays;

        if (nights === durationDays) {
            daysToAdd = durationDays;
        } else {
            daysToAdd = durationDays - 1;
        }

        endDate.setDate(endDate.getDate() + daysToAdd);

        if (data.guideId) {
            const conflict = await TourDeparture.findOne({
                where: {
                    guideId: data.guideId,
                    deleted: false,
                    status: { [Op.ne]: 'completed' },
                    startDate: { [Op.lte]: endDate },
                    endDate: { [Op.gte]: startDate },
                },
                transaction: t
            });

            if (conflict) throw new Error("Huong dan vien dang ban trong thoi gian nay");
        }


        const departure = await TourDeparture.create(
            {
                ...data,
                startDate,
                endDate,
                availableSlots
            },
            { transaction: t }
        );

        await t.commit();
        return departure;
    } catch (error) {
        await t.rollback();
        throw error;
    }
};

const updateDeparture = async (id, data) => {
    const t = await sequelize.transaction();

    try {
        const departure = await TourDeparture.findByPk(id, { transaction: t });
        if (!departure) {
            throw new Error("Không tìm thấy ngày khởi hành");
        }
        const tour = await Tour.findByPk(departure.tourId, { transaction: t });
        const startDate = data.startDate ? new Date(data.startDate) : new Date(departure.startDate);

        let endDate;
        if (data.startDate && new Date(data.startDate).getTime() !== new Date(departure.startDate).getTime()) {

            let daysToAdd;

            if (tour.nights === tour.durationDays)
                daysToAdd = tour.durationDays;
            else daysToAdd = tour.durationDays - 1;

            endDate = new Date(data.startDate);
            endDate.setDate(endDate.getDate() + daysToAdd);
        } else endDate = data.endDate ? new Date(data.endDate) : new Date(departure.endDate);
        const guideId = data.guideId ?? departure.guideId;
        if (guideId) {
            const conflict = await TourDeparture.findOne({
                where: {
                    guideId,
                    deleted: false,
                    status: { [Op.ne]: "completed" },
                    id: { [Op.ne]: id }, //ko tính người đang được gán hiện tại
                    startDate: { [Op.lte]: endDate },
                    endDate: { [Op.gte]: startDate }
                },
                transaction: t
            });

            if (conflict) {
                throw new Error("Hướng dẫn viên đang bận trong thời gian này");
            }
        }

        let availableSlots = departure.availableSlots;
        if (data.availableSlots !== undefined && data.availableSlots !== null) {
            availableSlots = Number(data.availableSlots);
            if (isNaN(availableSlots) || availableSlots < 0) {
                throw new Error("Số chỗ trống không hợp lệ");
            }
        }

        const updated = await departure.update(
            {
                ...data,
                startDate,
                endDate,
                guideId,
                availableSlots
            },
            { transaction: t }
        );

        await t.commit();
        return updated;

    } catch (error) {
        await t.rollback();
        throw error;
    }
};

const deleteDeparture = async (id) => {
    const departure = await TourDeparture.findOne({
        where: {
            id,
            deleted: false
        }
    });
    if (!departure) {
        throw new Error("khong tim thay ngay khoi hanh");
    }
    return await departure.update({
        deleted: true,
        deletedAt: new Date()
    });
};



module.exports = {
    getDepartures, getADeparture, getAllDepartures, createDeparture,
    updateDeparture, deleteDeparture
};