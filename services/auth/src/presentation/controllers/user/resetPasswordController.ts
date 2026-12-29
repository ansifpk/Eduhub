import { NextFunction, Request, Response } from "express";
import { IController } from "../../../shared/IController";
import { StatusCodes } from "@eduhublearning/common";
import { IResetPassword } from "../../../application/interfaces/user/useCases/IResetPassword";


export class ResetPasswordController implements IController{
    constructor(private readonly _useCase:IResetPassword){}
    public async handle(req:Request,res:Response,next:NextFunction): Promise<any> {
       try {
    const {userId} = req.params
    const {password,newPassword,conPassword} = req.body
    // void on success — throws on failure, so respond unconditionally
    // (the old `if (data)` guard hung the request once data was void)
    await this._useCase.execute({userId,password,newPassword,conPassword});
    res.status(StatusCodes.OK).send({ success: true });
   } catch (error) {
    next(error);
   }
    }

}