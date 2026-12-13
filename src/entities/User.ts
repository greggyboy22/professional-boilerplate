
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn
} from 'typeorm';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ length: 100 })
    name!: string;

    @Column({ length: 100, unique: true })
    email!: string;

    @Column({ length: 255, select: false })
    password!: string;

    @Column({ default: true })
    isActive!: boolean;

    @Column({ type: 'int', nullable: true })
    age!: number | null;

    @Column({ default: false })
    isVerified!: boolean;

    @Column({ type: 'varchar', length: 255, nullable: true })
    verificationToken!: string | null;

    @Column({ type: 'datetime', nullable: true })
    verificationTokenExpiry!: Date | null;

    @Column({ type: 'varchar', length: 255, nullable: true })
    resetPasswordToken!: string | null;

    @Column({ type: 'datetime', nullable: true })
    resetPasswordExpiry!: Date | null;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
