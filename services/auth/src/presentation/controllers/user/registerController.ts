import { IController } from "@eduhublearning/common";
import { Request, Response, NextFunction } from "express";
import { IUserSignUp } from "../../../application/interfaces/user/useCases/IUserSignUp";
import { setAuthCookie } from "../../helpers/cookies";

export class RegisterController implements IController {
    constructor(private readonly _useCase:IUserSignUp) {
        
    }
    public async  handle(req: Request, res: Response, next: NextFunction): Promise<void> {
       try {
      const token = await this._useCase.execute({user:req.body});
      if (token) {
        setAuthCookie(res, 'verificationToken', token, 30 * 24 * 60 * 60 * 1000);
        res.status(200).json({
          succes: true,
          message: "verification otp has been send to the Email",
        });
      }
    } catch (err) {
      next(err);
    }
    }
}