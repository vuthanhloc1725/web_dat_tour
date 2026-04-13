const router = require("express").Router();

const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware")
const validateMiddleware = require("../middlewares/validate.middleware")

// Auth
router.post("/register", validateMiddleware.validateRegister, authController.register);
router.post("/login", validateMiddleware.validateLogin, authController.login);
router.post("/refresh-token", authMiddleware.verifyRefreshToken, authController.refreshToken);
router.post("/logout", authController.logout);

module.exports = router;    