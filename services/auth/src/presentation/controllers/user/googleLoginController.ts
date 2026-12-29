import { Request, Response, NextFunction } from "express";
import { IController } from "../../../shared/IController";
import { StatusCodes } from "@eduhublearning/common";
import { IGoogleLogin } from "../../../application/interfaces/user/useCases/IGoogleLogin";
import { setAuthCookie } from "../../helpers/cookies";

export class GoogleLoginController implements IController {
    constructor(private readonly _useCase:IGoogleLogin) {
        
    }
    public async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
       try {
       const {email,name,password} = req.body;
      const userAndToken = await this._useCase.execute(
       { email,
        name,
        password,
        }
      );
      if (userAndToken) {
        // path:"/" added — these cookies were previously set WITHOUT a path, so
        // the browser only sent them back to the googleLogin route itself and
        // every other endpoint saw them missing (helper always sets path:"/")
        setAuthCookie(res, 'accessToken', userAndToken.token.accessToken, 15 * 60 * 1000);
        setAuthCookie(res, 'refreshToken', userAndToken.token.refreshToken, 30 * 24 * 60 * 60 * 1000);

          res.status(StatusCodes.OK).send({ success: true, user: userAndToken });
      }
    } catch (err) {
     next(err);
    }
    }
}