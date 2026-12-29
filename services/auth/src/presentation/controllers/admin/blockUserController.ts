import { Request, Response, NextFunction } from "express";
import { StatusCodes } from "@eduhublearning/common";
import { IEventPublisher } from "../../../domain/interfaces/serviceInterfaces/IEventPublisher";
import { IController } from "../../../shared/IController";
import { IBlockUser } from "../../../application/interfaces/admin/useCases/IBlockUser";

export class BlockUserController implements IController {
  constructor(
    private readonly _useCase: IBlockUser,
    private readonly _eventPublisher: IEventPublisher,
  ) {}
  public async handle(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { userId } = req.params;
      const user = await this._useCase.execute({ userId });

      if (user) {
        await this._eventPublisher.userBlocked({
          _id: user._id!,
          isBlock: user.isBlock!,
        });
        res.status(StatusCodes.OK).send({ success: true, data: user });
      }
    } catch (error) {
      next(error);
    }
  }
}
