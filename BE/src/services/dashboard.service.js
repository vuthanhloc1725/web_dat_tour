const { Booking, Tour, TourDeparture, User } = require("../models/index.model");
const { Sequelize } = require("sequelize");


const getOverviewStats = async () => {
    const [tours, guides, customers, bookings, recentOrder, topTours] = await Promise.all([
        Tour.count(),
        User.count({ where: { role: 'guide' } }),
        User.count({ where: { role: 'user' } }),
        Booking.count(),


        // lấy 5 đơn hàng gần nhất
        Booking.findAll({
            order: [['bookingDate', 'DESC']],
            include: [{
                model: TourDeparture,
                attributes: ["startDate"],
                include: [{ model: Tour, attributes: ["tourName"] }]
            }],
            limit: 5
        }),
        // lấy 6 tour bán chạy nhất
        Booking.findAll({
            attributes: [
                [Sequelize.col('TourDeparture.tourId'), 'tourId'],
                [Sequelize.col('TourDeparture->Tour.tourName'), 'tourName'],
                [Sequelize.fn('COUNT', Sequelize.col('Booking.id')), 'totalBookings'],
                [Sequelize.fn('SUM', Sequelize.col('Booking.quantityPeople')), 'totalPeople']
            ],
            where: { status: "confirmed" },
            include: [{
                model: TourDeparture,
                attributes: [],
                include: [{ model: Tour, attributes: ['id', 'tourName'] }]
            }],
            group: ['TourDeparture.tourId', 'TourDeparture->Tour.id', 'TourDeparture->Tour.tourName'],
            order: [[Sequelize.literal('totalBookings'), 'DESC']],
            limit: 6,
            raw: false
        })
    ]);

    return { tours, guides, customers, bookings, recentOrder, topTours };
};
const getRevenueStats = async (yearInput) => {
    const year = parseInt(yearInput) || new Date().getFullYear();

    const { rows: bookingList } = await Booking.findAndCountAll({
        where: Sequelize.where(Sequelize.fn('YEAR', Sequelize.col('bookingDate')), year),
        include: [{
            model: TourDeparture,
            include: [{ model: Tour, attributes: ['vip'] }]
        }]
    });

    const monthlyRevenue = Array(12).fill(0);

    //mảng chứa doanh VIP/Thường cho từng tháng
    const monthlyDetails = Array.from({ length: 12 }, () => ({ vip: 0, normal: 0 }));
    let yearVip = 0, yearNormal = 0;

    bookingList.forEach(item => {
        if (item.status === 'confirmed') {
            const d = new Date(item.bookingDate);
            const m = d.getMonth();
            const price = Number(item.totalPrice);

            monthlyRevenue[m] += price;

            if (item.TourDeparture?.Tour?.vip) {
                yearVip += price;
                monthlyDetails[m].vip += price;
            } else {
                yearNormal += price;
                monthlyDetails[m].normal += price;
            }
        }
    });

    return {
        year,
        chartData: {
            monthlyRevenue,
            monthlyDetails,
            yearPie: { vip: yearVip, normal: yearNormal }
        }
    };
};
module.exports = { getOverviewStats, getRevenueStats };