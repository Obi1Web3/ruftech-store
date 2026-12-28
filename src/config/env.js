const { z } = require('zod');
const crypto = require('node:crypto');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  BASE_URL: z.string().url().default('http://localhost:3000'),
  SESSION_SECRET: z.string().min(32).optional(),
  DB_CLIENT: z.enum(['sqlite','mysql']).default('sqlite'),
  DB_FILE: z.string().default('storage/ruftech.sqlite'),
  DB_HOST: z.string().default('127.0.0.1'), DB_PORT: z.coerce.number().default(3306),
  DB_NAME: z.string().default('ruftech_store'), DB_USER: z.string().default('root'), DB_PASSWORD: z.string().default(''),
  PAYMENT_PROVIDER: z.enum(['paystack', 'flutterwave', 'disabled']).default('disabled'),
  PAYSTACK_SECRET_KEY: z.string().optional(), PAYSTACK_PUBLIC_KEY: z.string().optional(),
  FLUTTERWAVE_SECRET_KEY: z.string().optional(), FLUTTERWAVE_WEBHOOK_SECRET: z.string().optional(), SMTP_HOST: z.string().optional(), SMTP_PORT: z.coerce.number().optional(),
  GA_MEASUREMENT_ID: z.string().optional(), ADMIN_EMAIL: z.string().email().optional(), ADMIN_PASSWORD: z.string().min(12).optional(),
  SMTP_USER: z.string().optional(), SMTP_PASSWORD: z.string().optional(), MAIL_FROM: z.string().optional(), UPLOAD_DIR: z.string().default('storage/uploads')
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) throw new Error(`Invalid environment configuration: ${parsed.error.issues.map(i => i.path.join('.') + ' ' + i.message).join('; ')}`);
if (parsed.data.NODE_ENV === 'production' && !parsed.data.SESSION_SECRET) throw new Error('SESSION_SECRET must be configured for production');
if (parsed.data.NODE_ENV === 'production' && parsed.data.DB_CLIENT !== 'mysql') throw new Error('Production must use DB_CLIENT=mysql');
const [nodeMajor,nodeMinor]=process.versions.node.split('.').map(Number);
if(parsed.data.DB_CLIENT==='sqlite'&&(nodeMajor<22||(nodeMajor===22&&nodeMinor<13)))throw new Error('DB_CLIENT=sqlite requires Node.js 22.13 or newer; use DB_CLIENT=mysql on Node.js 20/22.0–22.12.');
module.exports = { ...parsed.data, SESSION_SECRET: parsed.data.SESSION_SECRET || crypto.randomBytes(48).toString('base64url') };
