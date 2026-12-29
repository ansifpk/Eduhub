import { Request, Response, NextFunction } from "express";
import { StatusCodes } from "@eduhublearning/common";
import { IController } from "../../../shared/IController";
import { IBlockUser } from "../../../application/interfaces/admin/useCases/IBlockUser";

// presentation only: no publisher here — announcing the block is part of the
// business transaction and lives inside the BlockUser use case
export class BlockUserController implements IController {
  constructor(private readonly _useCase: IBlockUser) {}
  public async handle(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { userId } = req.params;
      const user = await this._useCase.execute({ userId });

      if (user) {
        res.status(StatusCodes.OK).send({ success: true, data: user });
      }
    } catch (error) {
      next(error);
    }
  }
}
