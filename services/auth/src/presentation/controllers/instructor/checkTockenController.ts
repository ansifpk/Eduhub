import { Request, Response, NextFunction } from "express";
import { IController } from "../../../shared/IController";
import { ForbiddenError, StatusCodes } from "@eduhublearning/common";
import { ICheckToken } from "../../../application/interfaces/instructor/useCases/ICheckToken";
import { setAuthCookie } from "../../helpers/cookies";

export class CheckTockenController implements IController {
  constructor(private readonly _useCase: ICheckToken) {}
  public async handle(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.cookies.refreshInstructorToken) {
        throw new ForbiddenError();
      }
      const tocken = req.cookies.refreshInstructorToken;

      const tockens = await this._useCase.execute({ tocken});
      if (tockens) {
        setAuthCookie(res, "accessInstructorToken", tockens.accessToken, 15 * 60 * 1000);
        setAuthCookie(res, "refreshInstructorToken", tockens.refreshToken, 30 * 24 * 60 * 60 * 1000);
        res.status(StatusCodes.OK).send({ success: true, tockens });
      }
    } catch (error) {
      next(error);
    }
  }
}
