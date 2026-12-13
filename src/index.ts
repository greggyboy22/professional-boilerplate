
import express, { Request, Response } from "express";
import dotenv from "dotenv";
import compression from "compression";

import { AppDataSource } from "./config/data-source";
import { config } from "./config/env";
import { userRoutes } from "./routes/userRoutes";
import { authRoutes } from "./routes/authRoutes";
import { errorHandler } from "./middleware/errorHandler";
import {
    helmetMiddleware,
    corsMiddleware,
    apiLimiter,
} from "./middleware/security";

dotenv.config();

const app = express();
const PORT = config.port;

// Security middleware
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(apiLimiter);

// Compression
app.use(compression());

// Request body parsing
app.use(express.json({ limit: "10kb" }));

// Health check
app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: "Server is healthy",
    });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
    });
});

// Global error handler
app.use(errorHandler);

// Start server
async function startServer() {
    try {
        console.log("Initializing database connection...");

        await AppDataSource.initialize();

        console.log("Database connected successfully");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}

startServer();
