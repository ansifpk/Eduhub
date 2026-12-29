import { Request, Response, NextFunction } from "express";
import { IController } from "../../../shared/IController";
import { StatusCodes } from "@eduhublearning/common";
import { IAdminLogin } from "../../../application/interfaces/admin/useCases/IAdminLogin";
import { setAuthCookie } from "../../helpers/cookies";

export class AdminLoginController implements IController {
    constructor(private readonly _useCase:IAdminLogin) {
        
    }
    public async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
        const {email,password} = req.body;
        const adminAndToken = await this._useCase.execute({email,password});
        if(adminAndToken){

          setAuthCookie(res, 'accessAdminToken', adminAndToken.token.accessToken, 15 * 60 * 1000);
          setAuthCookie(res, 'refreshAdminToken', adminAndToken.token.refreshToken, 30 * 24 * 60 * 60 * 1000);
          res.status(StatusCodes.OK).send(adminAndToken)
        }
       } catch (error) {
         next(error)
       }
    }
}