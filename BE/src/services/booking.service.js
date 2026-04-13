const { Booking, TourDeparture, Tour } = require("../models/index.model");
const { Op } = require("sequelize");
const sequelize = require("../configs/db.config");

const getBookings = async (page = 1, limit = 10, filter = {}) => {
    const offset = (page - 1) * limit;

    const { keyword, status, sort, type } = filter;

    let where = {};
    let order = [
        // [TourDeparture, Tour, "vip", "DESC"],
        ["bookingDate", "DESC"]
    ];

    if (keyword) {
        where[Op.or] = [
            { orderCode: { [Op.like]: `%${keyword}%` } },
            { fullName: { [Op.like]: `%${keyword}%` } },
            sequelize.where(sequelize.col("TourDeparture.Tour.tourName"), { [Op.like]: `%${keyword}%` })
        ];
    }

    if (status && status !== "all") {
        where.status = status;
    }


    let tourWhere = {};
    if (type && type !== "allType")
        tourWhere.vip = type === "vip";
    if (sort) {
        const [field, direction] = sort.split("_");
        order = [[field, direction.toUpperCase()]];
    }

    const { count, rows: bookingList } = await Booking.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order,
        include: [
            {
                model: TourDeparture,
                attributes: ["tourId", "startDate"],
                include: [
                    {
                        model: Tour,
                        attributes: ["id", "tourName", "vip"],
                        where: tourWhere,
                        required: true
                    }
                ],
                required: true
            }
        ]
    });

    return {
        totalBooking: count,
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        bookings: bookingList
    };
};

const getBookingHistory = async (page = 1, limit = 10, data) => {
    const offset = (page - 1) * limit;

    let where = {
        userId: data.userId
    };

    let tourDepartureWhere = {};

    switch (data.tab) {

        case "upcoming":
            where.status = {
                [Op.in]: ["pending", "confirmed"]
            };
            break;

        case "cancelled":
            where.status = "cancelled";
            break;

        case "completed":
            where.status = "confirmed";
            tourDepartureWhere.status = "completed";
            break;

        default:
            where.status = {
                [Op.in]: ["pending", "confirmed"]
            };
    }

    const { count, rows: bookingList } = await Booking.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        include: [
            {
                model: TourDeparture,
                required: true,
                attributes: ["tourId", "startDate", "status"],
                where: Object.keys(tourDepartureWhere).length
                    ? tourDepartureWhere
                    : undefined,
                include: [
                    {
                        model: Tour,
                        attributes: ["id", "tourName", "durationDays", "nights", "image", "destination", "vip"],
                        required: true
                    }
                ]
            }
        ]
    });

    return {
        totalBooking: count,
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        bookings: bookingList
    };
};

const createBooking = async (data, userId) => {
    const tourDeparture = await TourDeparture.findByPk(data.departureId);
    if (!tourDeparture) throw new Error("Chuyến đi không tồn tại");

    const today = new Date();
    const startDate = new Date(tourDeparture.startDate);

    if (today > startDate) {
        throw new Error("Ngày đặt phải trước ngày khởi hành");
    }

    const booking = await Booking.create({
        userId,
        ...data
    });

    const bookingId = booking.id;
    const orderCode = `ORD-${bookingId}`;
    await booking.update({ orderCode });

    return booking;
};

const updateStatusBooking = async (id, data) => {
    return await sequelize.transaction(async (t) => {

        const booking = await Booking.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });

        const departure = await TourDeparture.findByPk(booking.departureId, { transaction: t, lock: t.LOCK.UPDATE });

        const today = new Date();
        const startDate = new Date(departure.startDate);

        if (today >= startDate) {
            throw new Error("Không thể cập nhật trạng thái sau ngày khởi hành");
        }

        const oldStatus = booking.status;
        const newStatus = data.status;
        // không được confirm trong hoặc sau ngày khởi hành
        if (newStatus === "confirmed" && today >= startDate) {
            newStatus = "cancelled";
        }

        // confirm -> khác
        if (oldStatus === "confirmed" && newStatus !== "confirmed") {
            departure.availableSlots += booking.quantityPeople;
            await departure.save({ transaction: t });
        }

        // khác -> confirm
        if (newStatus === "confirmed" && oldStatus !== "confirmed") {
            if (departure.availableSlots < booking.quantityPeople) {
                // ko đủ slot -> full
                await booking.update({ status: "full" }, { transaction: t });
                return booking;
            }
            departure.availableSlots -= booking.quantityPeople;
            await departure.save({ transaction: t });
        }

        //  nếu có slot (do hủy) > 0 , status từ close -> open
        if (departure.availableSlots > 0 && departure.status === "close") {
            await departure.update({ status: "open" }, { transaction: t });
        }

        // slot = 0 -> status đóng
        if (departure.availableSlots === 0 && departure.status !== "close") {
            await departure.update({ status: "close" }, { transaction: t });
        }

        if (booking.status !== "full") {
            await booking.update({ status: newStatus }, { transaction: t });
        }

        return booking;
    });
};

const cancelBooking = async (id) => {
    return await sequelize.transaction(async (t) => {
        const booking = await Booking.findByPk(id, {
            transaction: t,
            lock: t.LOCK.UPDATE
        });

        const departure = await TourDeparture.findByPk(booking.departureId, {
            transaction: t,
            lock: t.LOCK.UPDATE
        });

        const today = new Date();
        const startDate = new Date(departure.startDate);

        if (today >= startDate) {
            throw new Error("Không thể hủy sau ngày khởi hành");
        }

        // Nếu booking đang confirmed thì trả lại số chỗ
        if (booking.status === "confirmed") {
            departure.availableSlots += booking.quantityPeople;

            if (departure.status === "close" && departure.availableSlots > 0) {
                departure.status = "open";
            }

            await departure.save({ transaction: t });
        }

        await booking.update(
            { status: "cancelled" },
            { transaction: t }
        );

        return booking;
    });
};

module.exports = {
    getBookings, getBookingHistory, createBooking,
    updateStatusBooking, cancelBooking
};