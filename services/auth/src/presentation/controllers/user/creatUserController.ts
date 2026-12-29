import { Request, Response, NextFunction } from "express";
import { NotAuthorizedError, StatusCodes } from "@eduhublearning/common";
import { IController } from "../../../shared/IController";
import { ICreateUser } from "../../../application/interfaces/user/useCases/ICreateUser";
import { setAuthCookie, clearAuthCookie } from "../../helpers/cookies";



export class CreatUserController implements IController {
    constructor(private readonly _useCase:ICreateUser) {
        
    }
    public async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            if(!req.cookies){
       throw new NotAuthorizedError()
      }
      if(!req.cookies.verificationToken){
        throw new NotAuthorizedError()
      }
      const token = req.cookies.verificationToken
      if (typeof token !== "string") {
        throw new NotAuthorizedError()
      }
      const result = await this._useCase.execute({
        token:token as string,
        otp:req.body.otp,
        
        });
   
      if (result) {
        // pure presentation: clear the verification cookie, set auth cookies,
        // echo the DTO the use case already mapped (entity never reaches here)
        clearAuthCookie(res, 'verificationToken');
        setAuthCookie(res, 'accessToken', result.tokens.accessToken, 15 * 60 * 1000);
        setAuthCookie(res, 'refreshToken', result.tokens.refreshToken, 30 * 24 * 60 * 60 * 1000);
      res.status(StatusCodes.CREATED).send({ succusse: true, user: result.user });
      }
        } catch (error) {
            next(error)
        }
    }
}
