const authRoutes = require("./auth.route");
const tourRoutes = require("./tour.route");
const departureRoutes = require("./departure.route");
const userRoutes = require("./user.route");
const bookingRoutes = require("./booking.route");
const dashboardRoutes = require("./dashboard.route");
const guideRoutes = require("./guide.route");
const messageRoutes = require("./message.route");

const routes = (app) => {
    app.use("/api/auth", authRoutes);
    app.use("/api", tourRoutes);
    app.use("/api/admin", departureRoutes);
    app.use("/api/admin", userRoutes);
    app.use("/api", bookingRoutes);
    app.use("/api/admin", dashboardRoutes);
    app.use("/api/guide", guideRoutes);
    app.use("/api", messageRoutes);
};

module.exports = routes;