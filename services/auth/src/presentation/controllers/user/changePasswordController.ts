import { Request, Response, NextFunction } from "express";
import { IController } from "../../../shared/IController";
import { StatusCodes } from "@eduhublearning/common";
import { IChangePassword } from "../../../application/interfaces/user/useCases/IChangePassword";

export class ChangePasswordConstroller implements IController {
    constructor(private readonly _useCase:IChangePassword) {
        
    }
    public async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
      const {email,password,confirmPassword} = req.body;
      // void on success — throws on failure, so respond unconditionally
      // (the old `if (data)` guard hung the request once data was void)
      await this._useCase.execute(
       { email,
        password,
        confirmPassword,
        }
      );
      res.status(StatusCodes.NO_CONTENT).send({ sucess: true });
    } catch (error) {
      next(error)
    }
    }
}