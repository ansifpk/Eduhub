import { Request, Response, NextFunction } from "express";
import { IController } from "../../../shared/IController";
import { StatusCodes } from "@eduhublearning/common";
import { IVerifyEmail } from "../../../application/interfaces/user/useCases/IVerifyEmail";

export class VerifyEmailController implements IController {
  constructor(private readonly _useCase: IVerifyEmail) {}
  public async handle(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { userId } = req.params;
      const { email } = req.body;
      // void on success — the OTP is never echoed back (it belongs to the
      // mailbox only; the frontend reads the OTP from its own form, not the
      // response). Throws on unknown user / wrong-expired OTP.
      await this._useCase.execute({ userId, email });
      res.status(StatusCodes.OK).send({ success: true });
    } catch (error) {
      next(error);
    }
  }
}
