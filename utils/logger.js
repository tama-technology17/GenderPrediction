import morgan from "morgan";

/**
 * Custom Morgan logger format
 * Logs: Method, URL, Status, Response Time
 */
export const requestLogger = morgan(
  ":method :url :status :res[content-length] - :response-time ms"
);
