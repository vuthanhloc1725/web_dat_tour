const router = require("express").Router();

const tourController = require("../controllers/tour.controller");
const authMiddleware = require("../middlewares/auth.middleware");

// Tour
router.get("/tour", authMiddleware.verifyTourAccess, tourController.getTours);
router.get("/tour/:id", tourController.getTourDetail);
router.get("/popular-tour", tourController.getTopTour);

router.post("/admin/tour", authMiddleware.verifyAccessTokenAdmin, tourController.createTour);
router.patch("/admin/tour/:id", authMiddleware.verifyAccessTokenAdmin, tourController.updateTour);
router.delete("/admin/tour/:id", authMiddleware.verifyAccessTokenAdmin, tourController.deleteTour);


module.exports = router;    