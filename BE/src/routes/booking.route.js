const router = require("express").Router();
const bookingController = require("../controllers/booking.controller");
const authMiddleware = require("../middlewares/auth.middleware");

router.get("/admin/booking", authMiddleware.verifyAccessTokenAdmin, bookingController.getBookings);
router.get("/booking-history", authMiddleware.verifyAccessToken, bookingController.getBookingHistory);
router.post("/booking", authMiddleware.verifyAccessToken, bookingController.createBooking);
router.patch("/admin/booking/:id", authMiddleware.verifyAccessTokenAdmin, bookingController.updateStatusBooking);
router.delete("/booking/:id", authMiddleware.verifyAccessToken, bookingController.cancelBooking);

module.exports = router;    