import 'reflect-metadata';

import express from 'express';
import { config } from './config/env';
import { AppDataSource } from './config/data-source';
import { logger } from './utils/logger';

import {
    helmetMiddleware,
    corsMiddleware,
    apiLimiter,
} from './middleware/security';

import { requestLoggingMiddleware } from './middleware/requestLogger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { userRoutes } from './routes/userRoutes';
import { healthRoutes } from './routes/healthRoutes';

export const app = express();

app.set('trust proxy', 1);

app.use(helmetMiddleware);
app.use(corsMiddleware);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/', apiLimiter);
app.use(requestLoggingMiddleware);

app.use('/health', healthRoutes);
app.use('/api/users', userRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export const startServer = async (): Promise<void> => {
    try {
        await AppDataSource.initialize();
        logger.info('Database connected successfully');

        if (config.isProd) {
            await AppDataSource.runMigrations();
            logger.info('Migrations executed');
        }

        const server = app.listen(config.port, () => {
            logger.info(`Server running on port ${config.port}`);
            logger.info(`Environment: ${config.env}`);
            logger.info(`Healthcheck: http://localhost:${config.port}/health`);
        });

        const gracefulShutdown = async (signal: string): Promise<void> => {
            logger.info(`${signal} received. Starting graceful shutdown...`);

            const forceExitTimer = setTimeout(() => {
                logger.error('Forced shutdown due to timeout');
                process.exit(1);
            }, 10000);
            forceExitTimer.unref();

            server.close(async () => {
                logger.info('HTTP server closed');

                try {
                    if (AppDataSource.isInitialized) {
                        await AppDataSource.destroy();
                        logger.info('Database connection closed');
                    }
                    clearTimeout(forceExitTimer);
                    logger.info('Graceful shutdown complete');
                    process.exit(0);
                } catch (shutdownError) {
                    logger.error('Error during shutdown:', shutdownError);
                    process.exit(1);
                }
            });
        };

        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    } catch (error) {
        logger.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();