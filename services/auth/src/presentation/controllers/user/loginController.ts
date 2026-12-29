import { Request, Response, NextFunction } from "express";
import { IController } from "../../../shared/IController";
import { StatusCodes } from "@eduhublearning/common";
import { ILoginUser } from "../../../application/interfaces/user/useCases/ILoginUser";
import { setAuthCookie } from "../../helpers/cookies";




export class LoginUserController implements IController{
    constructor(private readonly _useCase:ILoginUser){}
    public async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
       try {
      const {email,password} = req.body;
      const userAndTokens = await this._useCase.execute(
        {email,
        password}
      ); 
      if (userAndTokens) { 
        setAuthCookie(res, 'accessToken', userAndTokens.token.accessToken, 15 * 60 * 1000);
        setAuthCookie(res, 'refreshToken', userAndTokens.token.refreshToken, 30 * 24 * 60 * 60 * 1000);
        res.status(StatusCodes.OK).send(userAndTokens);
      }
    } catch (err) {
      next(err);
    }
    }
    
}