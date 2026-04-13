const { body, validationResult } = require("express-validator");

const validateRegister = [
    body("username")
        .notEmpty().withMessage("Username khong duoc de trong")
        .trim()
        .isLength({ min: 5 }).withMessage("Username phai co it nhat 5 ky tu")
        .matches(/^[A-Za-z][A-Za-z0-9]*$/)
        .withMessage("Username phai bat dau bang chu cai va chi gom chu va so")
        .toLowerCase(),

    body("password")
        .notEmpty().withMessage("Mat khau khong duoc de trong")
        .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/)
        .withMessage("Mat khau phai co it nhat 6 ky tu, gom it nhat 1 chu va 1 so"),

    body("confirmPassword")
        .notEmpty().withMessage("Xac nhan mat khau khong duoc de trong")
        .custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error("Mat khau xac nhan khong khop");
            }
            return true;
        }),

    body("fullName")
        .notEmpty().withMessage("Ho va ten khong duoc de trong")
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage("Ho va ten phai tu 2-50 ky tu"),

    body("phone")
        .notEmpty().withMessage("so dien thoai khong duoc de trong")
        .matches(/^(0|\+84)[0-9]{9}$/)
        .withMessage("So dien thoai khong hop le"),


    (req, res, next) => {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                errors: errors.array().map(err => err.msg)
            });
        }

        next();
    }
];

const validateLogin = (req, res, next) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: "Username va password khong duoc de trong"
        });
    }
    next();
};

module.exports = {
    validateRegister, validateLogin
}