const bcrypt = require("bcrypt");
const User = require("../models/user.model");
const UserProfile = require("../models/userProfile.model");
const jwt = require("jsonwebtoken");

const generateAccessToken = (user) => {
    return jwt.sign({
        id: user.id,
        role: user.role
    },
        process.env.JWT_ACCESS_KEY,
        { expiresIn: "30d" }
    );
}
const generateRefreshToken = (user) => {
    return jwt.sign({
        id: user.id,
        role: user.role
    },
        process.env.JWT_REFRESH_KEY,
        { expiresIn: "30d" }
    );
}

const registerService = async (data) => {

    const { username, password, confirmPassword, fullName, phone } = data;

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

    const newUser = await User.create({
        username,
        password: hashPassword
    });

    await UserProfile.create({
        userId: newUser.id,
        fullName,
        phone
    });
    const { password: secretPassword, ...others } = newUser.dataValues;
    return others;
};

const loginService = async (data) => {
    const { username, password } = data;

    const user = await User.findOne({
        where: {
            username,
            deleted: false
        }
    });
    if (!user) {
        throw new Error("Username khong ton tai");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        throw new Error("mat khau khong chinh xac");
    }
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    const { password: secretPassword, ...others } = user.dataValues;
    return {
        user: others, accessToken, refreshToken
    };
};

const refreshTokenService = (token) => {

    const user = jwt.verify(token, process.env.JWT_REFRESH_KEY);

    const newAccessToken = generateAccessToken({
        id: user.id,
        role: user.role
    });

    return newAccessToken;
};
module.exports = {
    registerService, loginService, refreshTokenService
};