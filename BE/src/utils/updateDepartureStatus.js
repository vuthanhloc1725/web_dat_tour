const cron = require("node-cron");
const { Op } = require("sequelize");
const { TourDeparture } = require("../models/index.model");

const startDepartureJob = () => {

    cron.schedule("0 0 * * *", async () => {
        try {

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const result = await TourDeparture.update(
                { status: "completed" },
                {
                    where: {
                        endDate: { [Op.lt]: today },
                        status: { [Op.ne]: "completed" },
                        deleted: false
                    }
                }
            );

        } catch (error) {
            console.error("Cron job error:", error);
        }
    }, {
        timezone: "Asia/Ho_Chi_Minh"
    });
};
startDepartureJob();
module.exports = startDepartureJob;