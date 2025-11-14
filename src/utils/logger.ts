// logger utility
import pino, { Logger as PinoLogger } from "pino";

const level = process.env.NIX_RUNNER_LOG_LEVEL || "info";

export const logger: PinoLogger = pino({
  level,
  transport: process.env.NODE_ENV === "development"
    ? {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:HH:MM:ss",
        }
      }
    : undefined
});
