import { Request, Response, NextFunction } from "express";
import { IController } from "../../../shared/IController";
import { StatusCodes } from "@eduhublearning/common";
import { clearAuthCookie } from "../../helpers/cookies";

export class LogOutInstrcutorController implements IController {
    
    public async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {      
        // clear with the SAME flags+path login set them with (the old code
        // cleared without path:"/" → browsers kept the cookie after logout)
        clearAuthCookie(res, "accessInstructorToken");
        clearAuthCookie(res, "refreshInstructorToken");
        res.status(StatusCodes.OK).send({ succuss: true, message: "logout success" });
      } catch (error) {
        next(error);
      }
    }
}