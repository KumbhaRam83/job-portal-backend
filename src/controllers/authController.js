import jwt from "jsonwebtoken";
import User from "../models/User.js";
import bcrypt from "bcryptjs";


// REGISTER USER
export const registerUser = async (req, res, next) => {
    try {
        
      const { name, email, password, role = "jobseeker" } = req.body || {};

// Required field validation
if (
    typeof name !== "string" || !name.trim() ||
    typeof email !== "string" || !email.trim() ||
    typeof password !== "string" || !password.trim()
) {
    return res.status(400).json({
        message: "Name, email and password are required"
    });
}

const allowedRoles = ["jobseeker", "employer"];

if (!allowedRoles.includes(role)) {
    return res.status(400).json({
        message: "Invalid role"
    });
}

        // Email validation
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (typeof email !== "string" || !emailRegex.test(email.trim())) {
    return res.status(400).json({
        message: "Invalid email address"
    });
}
         
         // Password validation
if (typeof password !== "string" || [...password].length < 15) {
    return res.status(400).json({
        message: "Password must contain at least 15 characters"
    });
}

if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
        message: "Password cannot exceed 72 bytes"
    });
}


        // Check if user already exists
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role
        });

        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    }catch (error) {
    next(error);
}
};


// LOGIN USER
export const loginUser = async (req, res, next) => {
    try {
      const { email, password } = req.body || {};

// Login input validation
if (
    typeof email !== "string" || !email.trim() ||
    typeof password !== "string" || !password.trim()
) {
    return res.status(400).json({
        message: "Email and password are required"
    });
}

        // Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        // Generate JWT Token
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        // Send response
        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
    next(error);
}
};