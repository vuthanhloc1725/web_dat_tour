const dashboardService = require("../services/dashboard.service");

const getOverviewStats = async (req, res) => {
    try {
        const result = await dashboardService.getOverviewStats();
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}

const getRevenueStats = async (req, res) => {
    try {
        const result = await dashboardService.getRevenueStats(req.query.year);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}

module.exports = { getOverviewStats, getRevenueStats };