
import "reflect-metadata";
import { DataSource } from "typeorm";
import dotenv from "dotenv";
import { User } from "../entities/User";

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";

export const AppDataSource = new DataSource({
    type: "mysql",
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    username: process.env.DB_USERNAME || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_DATABASE || "boilerplate_db",

    synchronize: false,
    logging: !isProduction,

    entities: [User],
    migrations: ["src/migrations/*{.ts,.js}"],
    subscribers: [],

    extra: {
        connectionLimit: 10,
        ...(isProduction && {
            ssl: {
                rejectUnauthorized: true,
            },
        }),
    },
});
