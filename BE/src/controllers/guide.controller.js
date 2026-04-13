const guideService = require("../services/guide.service");

const getUpcomingTour = async (req, res) => {
    try {
        const { page = 1, limit = 15 } = req.query;
        const result = await guideService.getUpcomingTour(page, limit, req.user.id);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getTourLed = async (req, res) => {
    try {
        const { page = 1, limit = 15 } = req.query;
        const result = await guideService.getTourLed(page, limit, req.user.id);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: err.message
        });
    }
};

const getClients = async (req, res) => {
    try {
        const result = await guideService.getClients(req.params.departureId);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = { getUpcomingTour, getTourLed, getClients };