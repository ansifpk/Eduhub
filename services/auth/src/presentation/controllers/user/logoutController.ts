import { Request, Response } from "express";
import { IController } from "../../../shared/IController";
import { StatusCodes } from "@eduhublearning/common";
import { clearAuthCookie } from "../../helpers/cookies";
import { logger } from "../../../shared/logger";

export class LogOutController implements IController {

    public async handle(req: Request, res: Response): Promise<void> {
        try {
            // clear with the same flags+path login set them with (a clearCookie
            // without path:"/" does not match a cookie set with path:"/")
            clearAuthCookie(res, 'accessToken');
            clearAuthCookie(res, 'refreshToken');
            res.status(StatusCodes.OK).send({ succuss: true, message: "logout success" });
        } catch (error) {
            logger.error({ err: error }, "user logout failed");
        }
    }

}