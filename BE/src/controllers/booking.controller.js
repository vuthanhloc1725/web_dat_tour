const bookingService = require("../services/booking.service");

const getBookings = async (req, res) => {
    try {
        const { page = 1, limit = 10, ...other } = req.query;
        const result = await bookingService.getBookings(page, limit, other);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getBookingHistory = async (req, res) => {
    try {
        const { page = 1, limit = 10, tab = "upcoming", ...other } = req.query;
        const result = await bookingService.getBookingHistory(
            page,
            limit,
            {
                userId: req.user.id,
                tab: tab,
                filter: other
            }
        );
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const createBooking = async (req, res) => {
    try {
        console.log(req.body);
        const result = await bookingService.createBooking(req.body, req.user.id);
        res.status(201).json({
            message: "tao don thanh cong",
            result
        });
    } catch (error) {

        res.status(500).json({
            message: error.message || error.errors?.[0]?.message || "Server error"
        });
    }
};

const updateStatusBooking = async (req, res) => {
    try {
        const result = await bookingService.updateStatusBooking(req.params.id, req.body);
        res.status(200).json({
            message: "cap nhat don thanh cong",
            result
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const cancelBooking = async (req, res) => {
    try {
        const result = await bookingService.cancelBooking(req.params.id);
        res.status(200).json({
            message: "huy don thanh cong",
            result
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
};

module.exports = {
    getBookings, getBookingHistory, createBooking,
    updateStatusBooking, cancelBooking
}