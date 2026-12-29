import { Request, Response, NextFunction } from "express";
import { StatusCodes } from "@eduhublearning/common";
import { IController } from "../../../shared/IController";
import { IChangeEmail } from "../../../application/interfaces/user/useCases/IChangeEmail";

// presentation only: the emailChanged event is published by the use case
export class ChangeEmailController implements IController {
  constructor(private readonly _useCase: IChangeEmail) {

  }
  public async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params
      const { email, otp } = req.body
      const user = await this._useCase.execute({ userId, email, otp })
      if (user) {
        res.status(StatusCodes.OK).send({ success: true, user: user });
      }
    } catch (error) {
      next(error)
    }
  }
}