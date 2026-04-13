const router = require("express").Router();
const dashboardController = require("../controllers/dashboard.controller");
const authMiddleware = require("../middlewares/auth.middleware");

router.get("/dashboard", authMiddleware.verifyAccessTokenAdmin, dashboardController.getOverviewStats);
router.get("/revenue", authMiddleware.verifyAccessTokenAdmin, dashboardController.getRevenueStats);

module.exports = router;