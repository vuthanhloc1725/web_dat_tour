const userService = require("../services/user.service");


const getUser = async (req, res) => {
    const { role = "user", page, limit } = req.query;
    const data = await userService.getUser(role, page, limit, req.query);

    return res.json(data);
};

const getOneUser = async (req, res) => {
    try {
        const result = await userService.getOneUser(req.user.id);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}

const getUserProfile = async (req, res) => {
    try {
        const result = await userService.getUserProfile(req.params.id);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }

}

const createStaffAcount = async (req, res) => {
    try {
        const result = await userService.createStaffAcount(req.body);
        res.status(201).json({
            message: "tao thanh cong",
            newAccount: result
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }

};

const updateProfile = async (req, res) => {
    try {
        const result = await userService.updateProfile(req.user.id, req.body);
        res.status(200).json({
            message: "cap nhat thanh cong",
            update: result
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const deleteAccount = async (req, res) => {
    try {
        const result = await userService.deleteAccount(req.params.id);
        res.status(200).json({
            message: "xoa thanh cong",
            result: result
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    createStaffAcount, updateProfile, deleteAccount, getUser, getUserProfile, getOneUser
}