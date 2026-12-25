import winston from "winston";

const { combine, timestamp, errors, json, colorize, printf } = winston.format;
const isProduction = process.env.NODE_ENV === "production";

const consoleFormat = printf(({ level, message, stack }) => `${level}: ${stack || message}`);

const logger = winston.createLogger({
  level: isProduction ? "info" : "debug",
  silent: process.env.NODE_ENV === "test",
  format: combine(timestamp(), errors({ stack: true, cause: true }), json()),
  transports: [
    new winston.transports.Console(
      isProduction ? {} : { format: combine(colorize(), errors({ stack: true }), consoleFormat) },
    ),
  ],
});

// Production host ka disk temporary hota hai, wahan console logs hi kaafi hain
if (!isProduction && process.env.NODE_ENV !== "test") {
  const file = { maxsize: 5 * 1024 * 1024, maxFiles: 3 };
  logger.add(new winston.transports.File({ filename: "logs/error.log", level: "error", ...file }));
  logger.add(new winston.transports.File({ filename: "logs/combined.log", ...file }));
}

export default logger;
