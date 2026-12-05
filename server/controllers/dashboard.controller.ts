import type { Request, Response, NextFunction } from "express";
import { getDashboardSummary } from "../services/dashboard.service.js";

export async function dashboardSummaryController(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const data = await getDashboardSummary();

    res.status(200).json({
      success: true,
      data,
      message: "Dashboard summary retrieved successfully",
    });
  } catch (error) {
    next(error);
  }
}
