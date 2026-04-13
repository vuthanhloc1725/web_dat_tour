const jwt = require("jsonwebtoken");

const verifyAccessToken = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "Ban chua dang nhap"
        });
    }

    const token = authHeader.split(" ")[1];

    try {

        const user = jwt.verify(token, process.env.JWT_ACCESS_KEY);

        req.user = user;

        next();

    } catch (error) {

        return res.status(403).json({
            message: error.message
        });

    }

};
const verifyRefreshToken = (req, res, next) => {
    const token = req.cookies.refreshToken;

    if (!token) {
        return res.status(401).json({
            message: "Khong co refresh token"
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_REFRESH_KEY);

        req.user = decoded;

        next();
    } catch (error) {
        return res.status(403).json({
            message: "Refresh token khong hop le"
        });
    }
};

const verifyAccessTokenAdmin = (req, res, next) => {
    verifyAccessToken(req, res, () => {
        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        if (
            ["admin", "superadmin"].includes(req.user.role)
        ) {
            return next();
        }

        return res.status(403).json({
            message: "Ban khong co quyen"
        });
    });
};
const verifyAccessTokenSpAdmin = (req, res, next) => {
    verifyAccessToken(req, res, () => {
        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        if (req.user.role === "superadmin") {
            return next();
        }

        return res.status(403).json({
            message: "Ban khong co quyen"
        });
    });
};

const verifyUserListAccess = (req, res, next) => {
    verifyAccessToken(req, res, () => {
        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const roleQuery = req.query.role || "user";

        const PERMISSIONS = {
            user: ["admin", "superadmin"],
            guide: ["admin", "superadmin"],
            admin: ["superadmin"]
        };

        const allowedRoles = PERMISSIONS[roleQuery];

        if (!allowedRoles) {
            return res.status(400).json({
                message: "Role khong hop le"
            });
        }

        if (allowedRoles.includes(req.user.role)) {
            return next();
        }

        return res.status(403).json({
            message: "Ban khong co quyen"
        });
    });
};

const verifyTourListAccess = (req, res, next) => {
    verifyAccessToken(req, res, () => {
        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const roleQuery = req.query.role || "user";

        const PERMISSIONS = {
            user: ["admin", "superadmin"],
            admin: ["superadmin"]
        };

        const allowedRoles = PERMISSIONS[roleQuery];

        if (!allowedRoles) {
            return res.status(400).json({
                message: "Role khong hop le"
            });
        }

        if (allowedRoles.includes(req.user.role)) {
            return next();
        }

        return res.status(403).json({
            message: "Ban khong co quyen"
        });
    });
};

const verifyTourAccess = (req, res, next) => {

    if (!req.headers.authorization) {
        req.isAdmin = false;
        return next();
    }

    verifyAccessToken(req, res, () => {
        if (!req.user) {
            req.isAdmin = false;
            return next();
        }

        req.isAdmin =
            req.user.role === "admin" ||
            req.user.role === "superadmin";

        next();
    });
};
module.exports = {

    verifyAccessToken, verifyRefreshToken, verifyAccessTokenAdmin, verifyTourAccess,
    verifyAccessTokenSpAdmin, verifyUserListAccess, verifyTourListAccess
};