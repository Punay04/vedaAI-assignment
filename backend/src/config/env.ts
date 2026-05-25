import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

interface EnvConfig {
  PORT: number;
  MONGODB_URI: string;
  REDIS_URL: string;
  GEMINI_API_KEY: string;
  NODE_ENV: string;
  PUSHER_APP_ID?: string;
  PUSHER_KEY?: string;
  PUSHER_SECRET?: string;
  PUSHER_CLUSTER?: string;
}

function getEnvVar(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function getOptionalEnvVar(key: string): string | undefined {
  return process.env[key] || undefined;
}

export const config: EnvConfig = {
  PORT: parseInt(getEnvVar("PORT", "5050"), 10),
  MONGODB_URI: getEnvVar("MONGODB_URI", "mongodb://localhost:27017/veda-ai"),
  REDIS_URL: getEnvVar("REDIS_URL", "redis://localhost:6379"),
  GEMINI_API_KEY: getEnvVar("GEMINI_API_KEY"),
  NODE_ENV: getEnvVar("NODE_ENV", "development"),
  PUSHER_APP_ID: getOptionalEnvVar("PUSHER_APP_ID"),
  PUSHER_KEY: getOptionalEnvVar("PUSHER_KEY"),
  PUSHER_SECRET: getOptionalEnvVar("PUSHER_SECRET"),
  PUSHER_CLUSTER: getOptionalEnvVar("PUSHER_CLUSTER"),
};

export default config;
