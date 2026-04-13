const { Tour, TourDeparture, Booking, Category } = require("../models/index.model");
const { Op } = require("sequelize");
const { Sequelize } = require("sequelize");

const getTours = async (page = 1, limit = 9, data = {}, isAdmin = false) => {
    const offset = (page - 1) * limit;

    const where = {};

    const include = [
        {
            model: Category,
            attributes: ["id", "name", "slug"],
            ...(data.category && {
                where: { slug: data.category }
            })
        }
    ];


    if (!isAdmin) {
        where.deleted = false;
        where.status = "active";
    } else {
        // admin có thể filter deleted nếu muốn
        if (data.deleted !== undefined) {
            where.deleted = data.deleted === "true";
        }
    }

    if (data.keyword) {
        where[Op.or] = [
            { tourName: { [Op.like]: `%${data.keyword}%` } },
            { destination: { [Op.like]: `%${data.keyword}%` } }
        ];
    }

    let order = [];
    if (data.sortBy) {
        const sortOrder =
            data.sortOrder && data.sortOrder.toLowerCase() === "desc"
                ? "DESC"
                : "ASC";

        order.push([data.sortBy, sortOrder]);
    }

    const { count, rows } = await Tour.findAndCountAll({
        where,
        include,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order
    });

    return {
        totalTours: count,
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        tours: rows
    };
};

const getTourDetail = async (id) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tour = await Tour.findOne({
        where: {
            id,
            deleted: false
        },
        include: [
            {
                model: TourDeparture,
                attributes: ["id", "startDate", "status", "guideId", "availableSlots"],
                where: {
                    startDate: { [Op.gt]: today }
                },
                required: false
            }
        ],
    });

    if (!tour) {
        throw new Error("Tour khong ton tai");
    }

    return tour;
};

const createTour = async (data) => {
    return await Tour.create(data);
}

const updateTour = async (id, data) => {
    const tour = await Tour.findByPk(id);
    if (!tour) throw new Error("Tour khong ton tai");
    return await tour.update(data);
}



const deleteTour = async (id) => {
    const tour = await Tour.findByPk(id);
    if (!tour) throw new Error("Tour khong ton tai");
    return await tour.update(
        {
            deleted: true,
            status: "inactive",
            deletedAt: new Date()
        }
    );
};

const getTopTour = async () => {
    const topToursRaw = await Booking.findAll({
        attributes: [
            [Sequelize.col('TourDeparture.tourId'), 'tourId'],
            [Sequelize.fn('SUM', Sequelize.col('Booking.quantityPeople')), 'totalPeople']
        ],
        where: { status: "confirmed" },
        include: [
            {
                model: TourDeparture,
                attributes: []
            }
        ],
        group: ['TourDeparture.tourId'],
        order: [[Sequelize.fn('SUM', Sequelize.col('Booking.quantityPeople')), 'DESC']],
        limit: 6,
        raw: true
    });
    const tourIds = topToursRaw.map(t => t.tourId);

    const tours = await Tour.findAll({
        where: {
            id: tourIds
        }
    });
    const result = tourIds.map(id => {
        const tour = tours.find(t => t.id === id);
        const stat = topToursRaw.find(t => t.tourId === id);

        return {
            ...tour.toJSON(),
            totalPeople: stat.totalPeople
        };
    });
    return result;
};

module.exports = {
    getTours, getTourDetail, createTour,
    deleteTour, updateTour, getTopTour
};