const User = require("./user.model");
const UserProfile = require("./userProfile.model");
const Tour = require("./tour.model");
const TourDeparture = require("./tourDeparture.model");
const Booking = require("./booking.model");
const Message = require("./message.model");
const Category = require("./category.model");


// user - profile
User.hasOne(UserProfile, { foreignKey: "userId" });
UserProfile.belongsTo(User, { foreignKey: "userId" });


// tour - departure
Tour.hasMany(TourDeparture, { foreignKey: "tourId" });
TourDeparture.belongsTo(Tour, { foreignKey: "tourId" });


// guide - departure
User.hasMany(TourDeparture, { foreignKey: "guideId" });
TourDeparture.belongsTo(User, { foreignKey: "guideId" });


// booking - user
User.hasMany(Booking, { foreignKey: "userId" });
Booking.belongsTo(User, { foreignKey: "userId" });

// departure - bookng
TourDeparture.hasMany(Booking, { foreignKey: "departureId" });
Booking.belongsTo(TourDeparture, { foreignKey: "departureId" });

// category - tour
Category.hasMany(Tour, { foreignKey: "categoryId" });
Tour.belongsTo(Category, { foreignKey: "categoryId" });

module.exports = {
    User, UserProfile, Tour,
    TourDeparture, Booking, Message, Category
};