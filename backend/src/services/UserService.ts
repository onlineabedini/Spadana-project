import { PrismaClient, User } from '@prisma/client';
import { AppError } from '../utils/ErrorHandler';
import { BaseService } from './BaseService';
import * as argon2 from 'argon2';

export interface IUserService {
  registerUser(data: RegisterUserData): Promise<User>;
  findUserByMobile(mobile: string): Promise<User | null>;
  findUserByEmail(email: string): Promise<User | null>;
  findUserById(id: number): Promise<User | null>;
  findUserByIdentifier(identifier: string): Promise<User | null>;
  findExistingUser(email: string, mobile: string): Promise<User | null>;
}

export interface RegisterUserData {
  name: string;
  email: string;
  mobile: string;
  password: string;
}

export class UserService extends BaseService implements IUserService {
  constructor(prisma: PrismaClient) {
    super(prisma);
  }

  public async registerUser(data: RegisterUserData): Promise<User> {
    try {
      // Check for existing user (idempotency check).
      const existing = await this.findExistingUser(data.email, data.mobile);
      if (existing) {
        throw new AppError(409, 'User already exists');
      }

      // Hash the password.
      const hashedPassword = await this.hashPassword(data.password);

      // Create the user with verified status (frontend ensures verification)
      const user = await this.prisma.user.create({
        data: {
          ...data,
          password: hashedPassword,
          isMobileVerified: true,
          isEmailVerified: true,
        },
      });

      this.logInfo(`User registered: ${user.email}`);
      return user;
    } catch (error) {
      this.logError('Failed to register user:', error);
      throw error;
    }
  }

  public async findUserByMobile(mobile: string): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: { mobile },
    });
  }

  public async findUserByEmail(email: string): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: { email },
    });
  }

  public async findUserById(id: number): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: { id },
    });
  }

  public async findUserByIdentifier(identifier: string): Promise<User | null> {
    // Try to find user by email or mobile
    return await this.prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { mobile: identifier }],
      },
    });
  }

  public async findExistingUser(
    email: string,
    mobile: string
  ): Promise<User | null> {
    // Check if user exists by email or mobile.
    return await this.prisma.user.findFirst({
      where: {
        OR: [{ email }, { mobile }],
      },
    });
  }

  private async hashPassword(password: string): Promise<string> {
    // Hash password using Argon2.
    return await argon2.hash(password);
  }
}
