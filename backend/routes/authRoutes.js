const express = require("express");
const { body } = require("express-validator");

const{
    registerStartup,
    registerInvestor,
    login,
} = require("../Controllers/authController");

const router = express.Router();

const registrationValidation =[
    body("email")
    .isEmail()
    .withMessage("A valid email is required"),

    body("password")
    .isLength({ min: 8 })
    .withMessage("Password must contain at least8 characters"),
];

router.post("/register/startup", registrationValidation, registerStartup
);

router.post("/register/investor", registrationValidation, registerInvestor
);

router.post("/login",
    [
        body("email")
        .isEmail()
        .withMessage("A valid email is required")
        .normalizeEmail(),

        body("password")
        .notEmpty()
        .withMessage("Password is required"),
    ],
    login
);

module.exports = router;