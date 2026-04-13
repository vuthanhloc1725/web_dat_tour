const { User, UserProfile, Booking, TourDeparture } = require("../models/index.model");
const bcrypt = require("bcrypt");
const { Op, col } = require("sequelize");
const sequelize = require("../configs/db.config");

const getUser = async (role, page = 1, limit = 10, data = {}) => {
    const offset = (page - 1) * limit;

    const keyword = (data.keyword || "").trim();

    const where = {
        role,
        deleted: data.deleted === undefined ? false : data.deleted === "true",
    };

    if (keyword) {
        where[Op.or] = [
            sequelize.where(col("UserProfile.fullName"), {
                [Op.like]: `%${keyword}%`
            }),
            sequelize.where(col("UserProfile.phone"), {
                [Op.like]: `%${keyword}%`
            })
        ];
    }

    const include = [
        {
            model: UserProfile,
            attributes: ["fullName", "email", "phone", "avatar", "address"],
            required: true
        }
    ];

    if (role === "user") {
        include.push({
            model: Booking,
            attributes: ["orderCode", "totalPrice"]
        });
    }

    else if (role === "guide") {
        include.push({
            model: TourDeparture,
            attributes: ["id", "status"]
        });
    }

    const { count, rows } = await User.findAndCountAll({
        where,
        distinct: true,
        limit: parseInt(limit),
        offset: parseInt(offset),
        attributes: role === "admin" ? { exclude: ["password"] } : undefined,
        include
    });

    const mappedUsers = rows.map(item => {
        const plain = item.toJSON();

        if (role === "user") {
            const totalSpent = item.Bookings?.reduce(
                (sum, booking) => sum + Number(booking.totalPrice || 0),
                0
            ) || 0;

            const { password, ...others } = plain;
            return { ...others, totalSpent };
        }

        if (role === "guide") {
            const tourLead = item.TourDepartures?.filter(
                tour => tour.status === "completed"
            ).length || 0;

            const { password, ...others } = plain;
            return { ...others, tourLead };
        }

        return plain;
    });

    const resultKey =
        role === "user" ? "users" :
            role === "guide" ? "guides" :
                "admins";

    return {
        totalUsers: count,
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        [resultKey]: mappedUsers
    };
};

const getOneUser = async (id) => {
    const user = await User.findOne({
        where: {
            id: id
        },
        include: [
            {
                model: UserProfile,
                attributes: ["fullName", "phone", "email", "phone", "address", "avatar"]
            }
        ]
    });
    const { password: secretPassword, ...others } = user.dataValues;
    return others;
}

const getUserProfile = async (id) => {
    const profile = await UserProfile.findOne({
        where: {
            userId: id
        },
        include: [
            {
                model: User,
                attributes: ["username"]
            }
        ]
    });
    return profile;
}
const createStaffAcount = async (data) => {
    const { username, password, confirmPassword, role, fullName, phone, email, address } = data;
    if (password !== confirmPassword) {
        throw new Error("mat khau khong giong nhau");
    }

    const user = await User.findOne({
        where: { username }
    });

    if (user) {
        throw new Error("Username da ton tai");
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const newStaff = await User.create({
        username,
        password: hashPassword,
        role,
    });

    await UserProfile.create({
        userId: newStaff.id,
        fullName,
        phone,
        email,
        address
    });

    const { password: secretPassword, ...others } = newStaff.dataValues;
    return others;
};

const updateProfile = async (id, data) => {
    const profile = await UserProfile.findOne({
        where: { userId: id }
    });

    return await profile.update(data);
};

const deleteAccount = async (id) => {
    const user = await User.findByPk(id);
    return await user.update({
        deleted: true,
        deletedAt: new Date()
    });
};

module.exports = {
    createStaffAcount, updateProfile, deleteAccount, getUser, getUserProfile, getOneUser
};