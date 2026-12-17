import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";

import connectDB from "./src/config/db.js";

import authRoutes from "./src/routes/authRoutes.js";
import jobRoutes from "./src/routes/jobRoutes.js";
import applicationRoutes from "./src/routes/applicationRoutes.js";

const app = express();


// SECURITY MIDDLEWARE
app.use(helmet());


// CORS CONFIGURATION
const allowedOrigins = process.env.FRONTEND_URL
    ? [process.env.FRONTEND_URL]
    : [
        "http://localhost:5500",
        "http://127.0.0.1:5500"
    ];

app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));


// JSON MIDDLEWARE
app.use(express.json({
    limit: "100kb"
}));


// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);


// HOME ROUTE
app.get("/", (req, res) => {
    res.status(200).send("Job Portal Backend is running!");
});


// HANDLE UNKNOWN ROUTES
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});


// GLOBAL ERROR HANDLER
app.use((err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    // Detailed errors only during development
    if (process.env.NODE_ENV !== "production") {
        console.error("Error name:", err.name);
        console.error("Error stack:", err.stack);
    } else {
        console.error("Server error:", err.name, err.code);
    }

    // Invalid JSON
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Invalid JSON format"
        });
    }

    // Request body too large
    if (err.type === "entity.too.large") {
        return res.status(413).json({
            message: "Request body too large"
        });
    }

    // MongoDB validation error
    if (err.name === "ValidationError") {
        return res.status(400).json({
            message: "Invalid input data"
        });
    }

    // Invalid MongoDB ID
    if (err.name === "CastError") {
        return res.status(400).json({
            message: "Invalid ID or field value"
        });
    }

    // Duplicate database entry
    if (err.code === 11000) {
        return res.status(409).json({
            message: "Record already exists"
        });
    }

    // Unexpected errors
    return res.status(500).json({
        message: "Internal server error"
    });
});


// START SERVER
const PORT = Number(process.env.PORT || 5000);

const startServer = async () => {
    try {

        // Validate environment variables
        if (!process.env.MONGO_URI?.trim()) {
            throw new Error("MONGO_URI is missing");
        }

        if (!process.env.JWT_SECRET?.trim()) {
            throw new Error("JWT_SECRET is missing");
        }

        if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
            throw new Error("Invalid PORT");
        }

        // Connect database before starting server
        await connectDB();

        // Start Express server
        app.listen(PORT, (error) => {

            if (error) {
                console.error("Server startup failed:", error.code);
                process.exit(1);
            }

            console.log(`Server is running on port ${PORT}`);

        });

    } catch (error) {

        console.error("Server startup failed:", error.message);
        process.exit(1);

    }
};

startServer();