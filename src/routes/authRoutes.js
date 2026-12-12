import express from "express";
import {
    registerUser,
    loginUser
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();


// REGISTER USER
router.post("/register", registerUser);


// LOGIN USER
router.post("/login", loginUser);


// PROTECTED PROFILE ROUTE
router.get("/profile", protect, (req, res) => {
    res.status(200).json({
        message: "Profile accessed successfully",
        user: req.user
    });
});


export default router;