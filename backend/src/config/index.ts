import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('3000'),
  DATABASE_URL: z
    .string()
    .default('postgresql://user:password@localhost:5432/app'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.string().default('6379'),
  REDIS_PASSWORD: z.string().optional(),
  OTP_PROVIDER: z.string().default('console'),
  NODE_ENV: z.enum(['development', 'production']).default('development'),
  ALLOWED_ORIGINS: z
    .string()
    .default('http://localhost:5173,http://localhost:3000'),
  GMAIL_USER: z.string(),
  GMAIL_PASS: z.string(),
  OTP_RESEND_LIMIT: z.string().default('3'),
  OTP_RESEND_WINDOW_MIN: z.string().default('10'),
});

const env = envSchema.parse(process.env);

export const config = {
  port: parseInt(env.PORT, 10),
  dbUrl: env.DATABASE_URL,
  redisUrl: env.REDIS_URL,
  redisHost: env.REDIS_HOST,
  redisPort: parseInt(env.REDIS_PORT, 10),
  redisPassword: env.REDIS_PASSWORD,
  otpProvider: env.OTP_PROVIDER,
  isProd: env.NODE_ENV === 'production',
  allowedOrigins: env.ALLOWED_ORIGINS.split(','),
  gmailUser: env.GMAIL_USER,
  gmailPass: env.GMAIL_PASS,
  otpResendLimit: parseInt(env.OTP_RESEND_LIMIT, 10),
  otpResendWindowMin: parseInt(env.OTP_RESEND_WINDOW_MIN, 10),
};
