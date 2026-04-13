const express = require('express');
require('dotenv').config();
const cors = require("cors");
const cookieParser = require("cookie-parser");
const routes = require("./src/routes/index.route");
const updateDepartureStatus = require("./src/utils/updateDepartureStatus");
const startDepartureJob = require("./src/utils/updateDepartureStatus");

startDepartureJob();

const app = express();
const port = process.env.PORT || 8080;
app.use(cors({
    origin: true,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());


routes(app);


app.listen(port, () => {
    console.log(`App listening on port ${port}`);

    updateDepartureStatus();
});