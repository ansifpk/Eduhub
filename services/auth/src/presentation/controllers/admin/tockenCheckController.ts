import { Request, Response, NextFunction } from "express";
import { IController } from "../../../shared/IController";
import { ForbiddenError, StatusCodes } from "@eduhublearning/common";
import { ITokenCheck } from "../../../application/interfaces/admin/useCases/ITokenCheck";
import { setAuthCookie } from "../../helpers/cookies";

export class AdminTockenCheckController implements IController {
    constructor(private readonly _useCase:ITokenCheck) {
        
    }
    public async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {      
                  if(!req.cookies.refreshAdminToken){
                    throw new ForbiddenError()
                  }
                  const tocken = req.cookies.refreshAdminToken;
                  
                  const tockens  = await this._useCase.execute({tocken})
                  if(tockens){
                   
                    setAuthCookie(res, 'accessAdminToken', tockens.accessToken, 15 * 60 * 1000);
                    setAuthCookie(res, 'refreshAdminToken', tockens.refreshToken, 30 * 24 * 60 * 60 * 1000);
                    res.status(StatusCodes.OK).send({success:true,tockens});
                  }
                } catch (error) {
                  next(error)
                }
    }
}