
import { TableColumn } from "typeorm";
import type { MigrationInterface, QueryRunner } from "typeorm";

export class AddEmailVerificationAndPasswordReset1796966504300
    implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        const columns = [
            new TableColumn({
                name: "isVerified",
                type: "tinyint",
                default: 0,
            }),
            new TableColumn({
                name: "verificationToken",
                type: "varchar",
                length: "255",
                isNullable: true,
            }),
            new TableColumn({
                name: "verificationTokenExpiry",
                type: "datetime",
                isNullable: true,
            }),
            new TableColumn({
                name: "resetPasswordToken",
                type: "varchar",
                length: "255",
                isNullable: true,
            }),
            new TableColumn({
                name: "resetPasswordExpiry",
                type: "datetime",
                isNullable: true,
            }),
        ];

        for (const column of columns) {
            const exists = await queryRunner.hasColumn("users", column.name);

            if (!exists) {
                await queryRunner.addColumn("users", column);
            }
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        const columns = [
            "resetPasswordExpiry",
            "resetPasswordToken",
            "verificationTokenExpiry",
            "verificationToken",
            "isVerified",
        ];

        for (const column of columns) {
            const exists = await queryRunner.hasColumn("users", column);

            if (exists) {
                await queryRunner.dropColumn("users", column);
            }
        }
    }
}
