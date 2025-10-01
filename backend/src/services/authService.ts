import bcrypt from 'bcryptjs';
import { db } from '../database/connection.js';
import { users, auditLogs } from '../database/schema.js';
import { eq } from 'drizzle-orm';
import { generateToken } from '../middleware/auth.js';

export class AuthService {
  static async register(data: {
    email: string;
    password: string;
    name: string;
    role?: string;
    organizationId?: string;
  }) {
    try {
      // Check if user already exists
      const [existingUser] = await db
        .select()
        .from(users)
        .where(eq(users.email, data.email))
        .limit(1);

      if (existingUser) {
        return {
          success: false,
          message: 'User with this email already exists',
        };
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(data.password, 10);

      // Create user
      const [newUser] = await db
        .insert(users)
        .values({
          email: data.email,
          password: hashedPassword,
          name: data.name,
          role: data.role || 'analyst',
          organizationId: data.organizationId,
          isActive: true,
        })
        .returning();

      // Generate token
      const token = generateToken({
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        organizationId: newUser.organizationId || undefined,
      });

      // Log audit
      await db.insert(auditLogs).values({
        userId: newUser.id,
        action: 'user_registered',
        resource: 'auth',
        details: `User ${newUser.email} registered`,
      });

      return {
        success: true,
        data: {
          user: {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
            role: newUser.role,
            organizationId: newUser.organizationId,
          },
          token,
        },
      };
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        message: 'Failed to register user',
      };
    }
  }

  static async login(email: string, password: string, ipAddress?: string) {
    try {
      // Find user
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (!user) {
        return {
          success: false,
          message: 'Invalid email or password',
        };
      }

      if (!user.isActive) {
        return {
          success: false,
          message: 'Account is inactive. Please contact administrator.',
        };
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        return {
          success: false,
          message: 'Invalid email or password',
        };
      }

      // Update last login
      await db
        .update(users)
        .set({ lastLogin: new Date() })
        .where(eq(users.id, user.id));

      // Generate token
      const token = generateToken({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        organizationId: user.organizationId || undefined,
      });

      // Log audit
      await db.insert(auditLogs).values({
        userId: user.id,
        action: 'user_login',
        resource: 'auth',
        details: `User ${user.email} logged in`,
        ipAddress,
      });

      return {
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            organizationId: user.organizationId,
          },
          token,
        },
      };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: 'Failed to login',
      };
    }
  }

  static async getProfile(userId: string) {
    try {
      const [user] = await db
        .select({
          id: users.id,
          email: users.email,
          name: users.name,
          role: users.role,
          organizationId: users.organizationId,
          lastLogin: users.lastLogin,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (!user) {
        return {
          success: false,
          message: 'User not found',
        };
      }

      return {
        success: true,
        data: user,
      };
    } catch (error) {
      console.error('Get profile error:', error);
      return {
        success: false,
        message: 'Failed to get user profile',
      };
    }
  }
}

