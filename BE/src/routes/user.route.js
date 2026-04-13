const router = require("express").Router();

const userController = require("../controllers/user.controller");
const authMiddleware = require("../middlewares/auth.middleware");


router.get("/user", authMiddleware.verifyUserListAccess, userController.getUser);
router.get("/user/me", authMiddleware.verifyAccessToken, userController.getOneUser);
router.get("/profile/:id", authMiddleware.verifyAccessToken, userController.getUserProfile);
router.post("/staff", authMiddleware.verifyAccessTokenAdmin, userController.createStaffAcount);
router.patch("/profile", authMiddleware.verifyAccessToken, userController.updateProfile);
router.delete("/user/:id", authMiddleware.verifyAccessTokenAdmin, userController.deleteAccount);

module.exports = router;  