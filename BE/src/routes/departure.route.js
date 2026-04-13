const router = require("express").Router();

const departureController = require("../controllers/departure.controller");
const authMiddleware = require("../middlewares/auth.middleware");

router.get("/tour/:tourId/departure", authMiddleware.verifyAccessTokenAdmin, departureController.getDepartures);
router.get("/departure/:id", authMiddleware.verifyAccessTokenAdmin, departureController.getADeparture);
router.post("/tour/:tourId/departure", authMiddleware.verifyAccessTokenAdmin, departureController.createDeparture);
router.patch("/departure/:id", authMiddleware.verifyAccessTokenAdmin, departureController.updateDeparture);
router.delete("/departure/:id", authMiddleware.verifyAccessTokenAdmin, departureController.deleteDeparture);

module.exports = router;   