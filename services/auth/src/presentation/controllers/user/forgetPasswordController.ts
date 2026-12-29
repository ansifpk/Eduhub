import { Request, Response, NextFunction } from "express";
import { IController } from "../../../shared/IController";
import { StatusCodes } from "@eduhublearning/common";
import { IForgetPassword } from "../../../application/interfaces/user/useCases/IForgetPassword";

export class ForgetPasswordController implements IController {

    constructor(private readonly _useCase:IForgetPassword) {}

    public async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
     // void on success — the use case throws on failure, so respond
     // unconditionally (the old `if (data)` guard hung the request forever
     // once the use case stopped returning a value)
     await this._useCase.execute({email:req.body.email});
     res.status(StatusCodes.NO_CONTENT).send({ sucess: true });
   } catch (error) {
    next(error);
   }
    }

}