const tourService = require("../services/tour.service");

const getTours = async (req, res) => {
    const { page = 1, limit = 9, ...other } = req.query;

    const isAdmin =
        req.user?.role === "admin" ||
        req.user?.role === "superadmin";

    const data = await tourService.getTours(
        page,
        limit,
        other,
        isAdmin
    );

    return res.json(data);
};

const getTourDetail = async (req, res) => {

    try {

        const { id } = req.params;

        const result = await tourService.getTourDetail(id);

        res.status(200).json(result);

    } catch (error) {

        res.status(404).json({
            message: error.message
        });

    }

};

const createTour = async (req, res) => {
    try {
        const result = await tourService.createTour(req.body);
        res.status(201).json({
            message: "tao thanh cong",
            data: result
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const updateTour = async (req, res) => {
    try {
        const result = await tourService.updateTour(req.params.id, req.body);
        res.status(200).json({
            message: "cap nhat thanh cong",
            data: result
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

const deleteTour = async (req, res) => {
    try {
        const result = await tourService.deleteTour(req.params.id);
        res.status(200).json({
            message: "xoa thanh cong",
            data: result
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

const getTopTour = async (req, res) => {
    try {
        const result = await tourService.getTopTour();
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}

module.exports = {
    getTours, getTourDetail, createTour,
    deleteTour, updateTour, getTopTour
};