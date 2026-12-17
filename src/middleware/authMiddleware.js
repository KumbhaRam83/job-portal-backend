import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Authentication middleware
const protect = async (req, res, next) => {
    try {

        // Get Authorization header
        const authorization = req.headers.authorization;

        // Check whether Bearer token exists
        if (!authorization || !authorization.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Not authorized, no token"
            });
        }

        // Extract token
        const token = authorization.slice(7).trim();

        // Check whether token is empty
        if (!token) {
            return res.status(401).json({
                message: "Not authorized, no token"
            });
        }

        // Verify JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ["HS256"]
            }
        );

        // Validate user ID
        if (
            typeof decoded.id !== "string" ||
            !/^[a-fA-F0-9]{24}$/.test(decoded.id)
        ) {
            return res.status(401).json({
                message: "Invalid token"
            });
        }

        // Find user without password
        const user = await User.findById(decoded.id)
            .select("-password");

        // Check whether user still exists
        if (!user) {
            return res.status(401).json({
                message: "User no longer exists"
            });
        }

        // Attach user to request
        req.user = user;

        // Continue to the next middleware or controller
        return next();

    } catch (error) {

        // Handle expired token
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                message: "Token expired. Please login again"
            });
        }

        // Handle invalid token
        if (
            error.name === "JsonWebTokenError" ||
            error.name === "NotBeforeError"
        ) {
            return res.status(401).json({
                message: "Not authorized, invalid token"
            });
        }

        // Forward unexpected errors to global error handler
        return next(error);
    }
};

export default protect;