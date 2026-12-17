import { rateLimit } from "express-rate-limit";

import express from "express";
import {
    registerUser,
    loginUser
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Login rate limiter
const loginLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many login attempts. Try again after 1 minute."
    }
});

// Registration rate limiter
const registerLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many registration attempts. Try again after 1 minute."
    }
});

// REGISTER USER
router.post("/register", registerLimiter, registerUser);



// LOGIN USER
router.post("/login", loginLimiter, loginUser);


// PROTECTED PROFILE ROUTE
router.get("/profile", protect, (req, res) => {
    res.status(200).json({
        message: "Profile accessed successfully",
        user: req.user
    });
});


export default router;