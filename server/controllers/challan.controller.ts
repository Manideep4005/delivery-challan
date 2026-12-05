import type { Request, Response, NextFunction } from "express";
import { challanSchema } from "../validators/challan.validator.js";

import {
  createChallan,
  listChallans,
  getChallanById,
  updateChallan,
  deleteChallan,
  duplicateChallan,
} from "../services/challan.service.js";

import { success, failure } from "../utils/response.js";

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = challanSchema.safeParse(req.body);

    if (!parsed.success) {
      return failure(
        res,
        parsed.error.issues[0]?.message || "Invalid challan data",
      );
    }

    const challan = await createChallan(parsed.data);
    return success(res, challan, 201);
  } catch (error) {
    next(error);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

    const fromDate = String(req.query.fromDate || "");
    const toDate = String(req.query.toDate || "");

    if (fromDate && Number.isNaN(Date.parse(fromDate))) {
      return failure(res, "Invalid from date");
    }

    if (toDate && Number.isNaN(Date.parse(toDate))) {
      return failure(res, "Invalid to date");
    }

    if (fromDate && toDate && fromDate > toDate) {
      return failure(res, "From date cannot be after to date");
    }

    const result = await listChallans({
      search: String(req.query.search || ""),
      fromDate,
      toDate,
      page,
      limit,
    });

    return success(res, result);
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const challan = await getChallanById(String(req.params.id));

    if (!challan) return failure(res, "Challan not found", 404);

    return success(res, challan);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = challanSchema.safeParse(req.body);

    if (!parsed.success) {
      return failure(
        res,
        parsed.error.issues[0]?.message || "Invalid challan data",
      );
    }

    const challan = await updateChallan(String(req.params.id), parsed.data);

    if (!challan) return failure(res, "Challan not found", 404);

    return success(res, challan);
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await deleteChallan(String(req.params.id));

    if (!deleted) return failure(res, "Challan not found", 404);

    return success(res, { id: String(req.params.id), deleted: true });
  } catch (error) {
    next(error);
  }
}

export async function duplicate(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const dcNumber =
      typeof req.body?.dcNumber === "string" ? req.body.dcNumber : undefined;

    const challan = await duplicateChallan(String(req.params.id), dcNumber);

    if (!challan) return failure(res, "Source challan not found", 404);

    return success(res, challan, 201);
  } catch (error) {
    next(error);
  }
}
