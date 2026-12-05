import express from "express";
import cors from "cors";

import { notFoundMiddleware } from "./middleware/not-found.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import challanRoutes from "./routes/challan.routes.js";
import companyRoutes from "./routes/company.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import { prisma } from "./config/prisma.js";

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  const start = performance.now();

  res.on("finish", () => {
    const duration = (performance.now() - start).toFixed(2);

    console.log(
      `[API] ${req.method} ${req.originalUrl} - ${duration} ms - ${res.statusCode}`,
    );
  });

  next();
});

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    data: {
      message: "Delivery Challan API is running",
    },
  });
});

app.get("/api/health/db", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.json({
      success: true,
      message: "Database connection successful",
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    return res.status(503).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

app.use("/api/dashboard", dashboardRoutes);
app.use("/api/challans", challanRoutes);
app.use("/api/settings/company", companyRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
