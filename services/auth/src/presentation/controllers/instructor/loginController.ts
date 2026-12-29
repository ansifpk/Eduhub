import { Request, Response, NextFunction } from "express";
import { IController } from "../../../shared/IController";
import { StatusCodes } from "@eduhublearning/common";
import { IInstructorLogin } from "../../../application/interfaces/instructor/useCases/IInstructorLogin";
import { setAuthCookie } from "../../helpers/cookies";

export class LoginInstructorController implements IController{
    constructor(private readonly _useCase:IInstructorLogin){}
    public async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
       try {
            const instructorAndToken = await this._useCase.execute({email:req.body.email,password:req.body.password});
            
            if(instructorAndToken){
              setAuthCookie(res, 'accessInstructorToken', instructorAndToken.token.accessToken, 15 * 60 * 1000);
              setAuthCookie(res, 'refreshInstructorToken', instructorAndToken.token.refreshToken, 30 * 24 * 60 * 60 * 1000);
              
              res.status(StatusCodes.OK).send(instructorAndToken)
            }
           } catch (error) {
             next(error);

           }
    }
    
} 