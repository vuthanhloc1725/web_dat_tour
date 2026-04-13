const Message = require("../models/message.model");
const { Op, fn, col } = require("sequelize");

const getMessage = async (page = 1, limit = 10, filter) => {
    const offset = (page - 1) * limit;

    const now = new Date();
    const days30Ago = new Date();
    days30Ago.setDate(now.getDate() - 30);

    let where = { createdAt: { [Op.gte]: days30Ago } };
    switch (filter.status) {
        case "pending":
            where.status = "pending";
            break;
        case "replied":
            where.status = "replied";
            break;
        default:
            where.status = "pending";
    }

    if (filter.keyword) {
        const keyword = filter.keyword.trim();

        where[Op.or] = [
            { fullName: { [Op.like]: `%${keyword}%` } },
            { subject: { [Op.like]: `%${keyword}%` } }
        ];
    }

    const { count, rows } = await Message.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset)
    });
    return {
        totalMessage: count,
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        messages: rows
    };
};

const getOneMessage = async (id) => {
    return await Message.findByPk(id);
};

const sendMessage = async (data) => {
    return await Message.create(data);
};

const updateStatusMessage = async (id, data) => {
    const message = await Message.findByPk(id);
    return await message.update(data);
};

const getMessageStats = async () => {
    const now = new Date();
    const days30Ago = new Date();
    days30Ago.setDate(now.getDate() - 30);

    const stats = await Message.findAll({
        attributes: [
            "status",
            [fn("COUNT", col("id")), "count"]
        ],
        where: {
            createdAt: { [Op.gte]: days30Ago }
        },
        group: ["status"]
    });

    let total = 0, pending = 0, replied = 0;
    stats.forEach(s => {
        total += parseInt(s.dataValues.count);
        if (s.status === "pending") pending = parseInt(s.dataValues.count);
        if (s.status === "replied") replied = parseInt(s.dataValues.count);
    });

    return { total, pending, replied };
};

const deleteMessage = async (id) => {
    return await Message.destroy({
        where: { id }
    });
};

module.exports = {
    getMessage, sendMessage, deleteMessage,
    getMessageStats, updateStatusMessage, getOneMessage
};