const router = require("express").Router();

const messageController = require("../controllers/message.controller");
const authMiddleware = require("../middlewares/auth.middleware")

router.get("/admin/message", authMiddleware.verifyAccessTokenAdmin, messageController.getMessage);
router.get("/admin/message/stat", authMiddleware.verifyAccessTokenAdmin, messageController.getMessageStats);
router.get("/admin/message/:id", authMiddleware.verifyAccessTokenAdmin, messageController.getOneMessage);
router.post("/message", messageController.sendMessage);
router.patch("/admin/message/:id", authMiddleware.verifyAccessTokenAdmin, messageController.updateStatusMessage);
router.delete("/admin/message/:id", authMiddleware.verifyAccessTokenAdmin, messageController.deleteMessage);

module.exports = router;    