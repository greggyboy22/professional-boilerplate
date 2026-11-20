
import { AppDataSource } from '../config/data-source';
import { seedUsers } from './userSeeder';
import { createLogger } from '../utils/logger';

const logger = createLogger('SeedRunner');

const runSeeds = async (): Promise<void> => {
    try {
        await AppDataSource.initialize();

        logger.info('Database connected for seeding');

        await seedUsers();

        logger.info('All seeds completed successfully');

    } catch (error) {
        logger.error('Seeding failed:', error);
        process.exitCode = 1;

    } finally {
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
        }
    }
};

runSeeds();
