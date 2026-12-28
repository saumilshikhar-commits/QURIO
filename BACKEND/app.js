
import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";

import urlRoutes from "./src/routes/urlRoutes.js";
import { redirectToOriginalUrl } from "./src/controllers/urlController.js";
import errorHandler from "./src/middleware/errorHandler.js";
import sanitizeInput from "./src/middleware/sanitizeInput.js";
import authRoutes from "./src/routes/authRoutes.js";

const app = express();

const allowedOrigins = (
  process.env.FRONTEND_URLS ||
  "http://localhost:5173,http://10.97.4.186:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(helmet());

app.use(express.json({ limit: "10kb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "10kb",
  })
);

app.use(cookieParser());

app.use(sanitizeInput);

app.use("/api/urls", urlRoutes);
app.use("/api/auth", authRoutes);

app.get("/:shortCode", redirectToOriginalUrl);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "URL Shortener API is running!",
  });
});

app.use(errorHandler);

export default app;
