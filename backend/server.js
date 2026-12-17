import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import db from "./config/db.js";
import chatRoutes from "./routes/chatRoutes.js";

import {
    notFound,
    errorHandler,
} from "./middleware/errorMiddleware.js";

dotenv.config();

const app = express();

// Middleware
app.use(
    cors({
        origin:
            process.env.CLIENT_URL ||
            "http://localhost:5173",
    })
);

app.use(express.json({ limit: "100kb" }));

// Home route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Nexa AI Backend is running",
    });
});

// Database health check
app.get("/api/health", (req, res) => {
    try {
        db.prepare("SELECT 1").get();

        res.status(200).json({
            status: "healthy",
            database: "SQLite connected",
            uptime: process.uptime(),
            timestamp: new Date(),
        });
    } catch {
        res.status(503).json({
            status: "unhealthy",
            database: "SQLite unavailable",
        });
    }
});

// Chat routes
app.use("/api/chat", chatRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});