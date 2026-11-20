import { AppDataSource } from '../config/data-source';
import { User } from '../entities/User';
import { NotFoundError, ConflictError } from '../utils/errors';
import bcrypt from 'bcrypt';
import { createLogger } from '../utils/logger';

const logger = createLogger('UserService');

interface FindAllOptions {
    page: number;
    limit: number;
    sort: string;
    order: 'ASC' | 'DESC';
}

export class UserService {
    private static getRepository() {
        return AppDataSource.getRepository(User);
    }

    static async findAll(options: FindAllOptions): Promise<[User[], number]> {
        const { page, limit, sort, order } = options;
        const skip = (page - 1) * limit;
        const userRepository = this.getRepository();
        
        return userRepository.findAndCount({
            select: ['id', 'name', 'email', 'isActive', 'age', 'createdAt', 'updatedAt'],
            order: { [sort]: order },
            skip,
            take: limit,
        });
    }

    static async findById(id: number): Promise<User> {
        const userRepository = this.getRepository();
        const user = await userRepository.findOne({
            where: { id },
            select: ['id', 'name', 'email', 'isActive', 'age', 'createdAt', 'updatedAt'],
        });
        
        if (!user) {
            throw new NotFoundError('User', id);
        }
        
        return user;
    }

    static async create(data: { 
        name: string; 
        email: string; 
        password: string; 
        age?: number 
    }): Promise<User> {
        const userRepository = this.getRepository();
        const existing = await userRepository.findOne({ 
            where: { email: data.email } 
        });
        
        if (existing) {
            throw new ConflictError('A user with this email already exists');
        }
        
        const hashedPassword = await bcrypt.hash(data.password, 10);
        
        const user = userRepository.create({
            ...data,
            password: hashedPassword,
        });
        
        const savedUser = await userRepository.save(user);
        const publicUser = { ...savedUser };
        delete (publicUser as Partial<User>).password;
        return publicUser as User;
    }

    static async update(
        id: number,
        data: Partial<Pick<User, 'name' | 'email' | 'age' | 'isActive'>> & { password?: string }
    ): Promise<User> {
        const userRepository = this.getRepository();
        const user = await userRepository.findOne({ where: { id } });
        
        if (!user) {
            throw new NotFoundError('User', id);
        }
        
        if (data.email && data.email !== user.email) {
            const existing = await userRepository.findOne({ 
                where: { email: data.email } 
            });
            
            if (existing) {
                throw new ConflictError('A user with this email already exists');
            }
        }

        if (data.password) {
            user.password = await bcrypt.hash(data.password, 10);
        }

        const { password, ...safeData } = data;
        Object.assign(user, safeData);

        const savedUser = await userRepository.save(user);
        const publicUser = { ...savedUser };
        delete (publicUser as Partial<User>).password;
        return publicUser as User;
    }

    static async delete(id: number): Promise<void> {
        const userRepository = this.getRepository();
        const user = await userRepository.findOne({ where: { id } });
        
        if (!user) {
            throw new NotFoundError('User', id);
        }
        
        await userRepository.remove(user);
    }
}