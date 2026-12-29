import { Request, Response, NextFunction } from "express";
import { NotAuthorizedError, StatusCodes } from "@eduhublearning/common";
import { IController } from "../../../shared/IController";
import { ICreateUser } from "../../../application/interfaces/user/useCases/ICreateUser";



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
       res.cookie('verificationToken','',{
        httpOnly:true,
        path:"/",
        expires:new Date(0)
       });

       res.cookie('accessToken',result.tokens.accessToken,{
          httpOnly: true,
          secure: process.env.NODE_ENV !== "development",
          sameSite:process.env.NODE_ENV !== 'development'?'none':'strict',
          path:"/",
          maxAge:15 * 60 * 1000,
        });
        res.cookie('refreshToken',result.tokens.refreshToken,{
          httpOnly:true,
          secure:process.env.NODE_ENV !== 'development',
          sameSite:process.env.NODE_ENV !== 'development'?'none':'strict',
          path:"/",
          maxAge:30 * 24 * 60 * 60 * 1000,
        });
      res.status(StatusCodes.CREATED).send({ succusse: true, user: result.user });
      }
        } catch (error) {
            next(error)
        }
    }
}
