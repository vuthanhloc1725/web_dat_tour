const router = require("express").Router();
const guideController = require("../controllers/guide.controller");
const authMiddleware = require("../middlewares/auth.middleware");

router.get("/upcoming-tour", authMiddleware.verifyAccessToken, guideController.getUpcomingTour);
router.get("/tour-led", authMiddleware.verifyAccessToken, guideController.getTourLed);
router.get("/client/:departureId", authMiddleware.verifyAccessToken, guideController.getClients);

module.exports = router;