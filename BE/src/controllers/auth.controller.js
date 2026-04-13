const authService = require("../services/auth.service");

const register = async (req, res) => {

    try {

        const result = await authService.registerService(req.body);
        res.status(201).json({
            message: "Dang ky thanh cong",
            data: result
        });

    } catch (err) {

        res.status(400).json({
            message: err.message
        });

    }

};
const login = async (req, res) => {
    try {
        const result = await authService.loginService(req.body);
        res.cookie("refreshToken", result.refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            path: "/"
        });
        res.status(200).json({
            message: "Dang nhap thanh cong",
            data: result.user,
            accessToken: result.accessToken
        });
    } catch (err) {
        res.status(400).json({
            message: err.message
        });
    }
};
const refreshToken = (req, res) => {
    const token = req.cookies.refreshToken;

    if (!token) {
        return res.status(401).json({
            message: "khong co refresh token"
        });
    }

    try {
        const newAccessToken = authService.refreshTokenService(token);

        res.status(200).json({
            accessToken: newAccessToken
        });
    } catch (err) {
        res.status(403).json({
            message: "refresh token khong hop le"
        });
    }
};

const logout = async (req, res) => {
    res.clearCookie("refreshToken");

    res.status(200).json({
        message: "Dang xuat thanh cong"
    });
};

module.exports = {
    register, login, refreshToken, logout
};