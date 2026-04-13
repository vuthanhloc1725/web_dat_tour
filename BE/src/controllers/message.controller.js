const messageService = require("../services/message.service");

const getMessage = async (req, res) => {
    try {
        const { page = 1, limit = 10, ...others } = req.query;
        const result = await messageService.getMessage(page, limit, others);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
const getOneMessage = async (req, res) => {
    try {
        const msg = await messageService.getOneMessage(req.params.id);
        res.status(200).json(msg);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getMessageStats = async (req, res) => {
    try {
        const result = await messageService.getMessageStats();
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const sendMessage = async (req, res) => {
    try {
        const result = await messageService.sendMessage(req.body);
        res.status(201).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const updateStatusMessage = async (req, res) => {
    try {
        const result = await messageService.updateStatusMessage(req.params.id, req.body);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}

const deleteMessage = async (req, res) => {
    try {
        const result = await messageService.deleteMessage(req.params.id);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getMessage, sendMessage, deleteMessage,
    getMessageStats, updateStatusMessage, getOneMessage
}