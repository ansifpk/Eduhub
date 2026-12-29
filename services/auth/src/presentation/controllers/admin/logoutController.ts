import { Request, Response, NextFunction } from "express";
import { IController } from "../../../shared/IController";
import { StatusCodes } from "@eduhublearning/common";
import { clearAuthCookie } from "../../helpers/cookies";
import { logger } from "../../../shared/logger";

export class AdminLogoutController implements IController {
 
    public async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {      
        // clear with the SAME flags+path login set them with — the old code
        // cleared without path:"/" (and with a redundant expires:0 set), which
        // browsers ignore, so the cookie could survive logout
        clearAuthCookie(res, "accessAdminToken");
        clearAuthCookie(res, "refreshAdminToken");
        res.status(StatusCodes.OK).send({ succuss: true, message: "logout success" });
      } catch (error) {
        logger.error({ err: error }, "admin logout failed");
        next(error)
      }
    }
}