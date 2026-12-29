import { Request, Response, NextFunction } from "express";
import { StatusCodes } from "@eduhublearning/common";
import { IEventPublisher } from "../../../domain/interfaces/serviceInterfaces/IEventPublisher";
import { IController } from "../../../shared/IController";
import { IChangeEmail } from "../../../application/interfaces/user/useCases/IChangeEmail";

export class ChangeEmailController implements IController {
  constructor(
    private readonly _useCase: IChangeEmail,
    private readonly _eventPublisher: IEventPublisher,
  ) {

  }
  public async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params
      const { email, otp } = req.body
      const user = await this._useCase.execute({ userId, email, otp })
      if (user) {
        await this._eventPublisher.emailChanged({
          _id: user._id!,
          email: user.email
        })
        res.status(StatusCodes.OK).send({ success: true, user: user });
      }
    } catch (error) {
      next(error)
    }
  }
}