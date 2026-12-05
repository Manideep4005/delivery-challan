import type { Request, Response, NextFunction } from "express";

import { companySettingsSchema } from "../validators/challan.validator.js";
import * as companyService from "../services/company.service.js";
import { success, failure } from "../utils/response.js";

export async function getCompanySettings(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const settings = await companyService.getCompanySettings();

    return success(res, settings);
  } catch (error) {
    next(error);
  }
}

export async function updateCompanySettings(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const parsed = companySettingsSchema.safeParse(req.body);

    if (!parsed.success) {
      return failure(
        res,
        parsed.error.issues.map((issue) => issue.message).join(", "),
        422,
      );
    }

    const settings = await companyService.updateCompanySettings(parsed.data);

    return success(res, settings);
  } catch (error) {
    next(error);
  }
}
