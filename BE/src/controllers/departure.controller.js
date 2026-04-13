const departureService = require("../services/departure.service");

const getDepartures = async (req, res) => {
    try {
        const { page = 1, limit = 9 } = req.query;
        const result = await departureService.getDepartures(page, limit, req.params.tourId);
        res.status(200).json(result);
    } catch (error) {
        // console.log(error);
        res.status(500).json({
            message: error.message
        });
    }

};

const getADeparture = async (req, res) => {
    try {
        const result = await departureService.getADeparture(req.params.id);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const createDeparture = async (req, res) => {
    try {
        const data = {
            ...req.body,
            tourId: req.params.tourId

        }
        const result = await departureService.createDeparture(data);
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

const updateDeparture = async (req, res) => {
    try {
        const result = await departureService.updateDeparture(req.params.id, req.body);
        res.status(200).json({
            message: "cap nhat thanh cong",
            data: result
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const deleteDeparture = async (req, res) => {
    try {
        const result = await departureService.deleteDeparture(req.params.id);
        res.status(200).json({
            message: "xoa thanh cong",
            data: result
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getDepartures, getADeparture, createDeparture, updateDeparture,
    deleteDeparture
}