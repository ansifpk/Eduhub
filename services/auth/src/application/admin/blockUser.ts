import { BadRequestError, ErrorMessages } from "@eduhublearning/common";
import { IBlockUser } from "../interfaces/admin/useCases/IBlockUser";
import { IAdminRepository } from "../../domain/interfaces/admin/repositories/IAdminRepository";
import { mapUserToBlockUserDto } from "../mapers/admin/mapUserToBlockUserDto";
import { IBlockUserResponseDto } from "../dtos/admin/BlockUserResponseDto";
import { IEventPublisher } from "../../domain/interfaces/serviceInterfaces/IEventPublisher";
import { logger } from "../../shared/logger";

export class BlockUser implements IBlockUser{
  constructor(
    private readonly repository: IAdminRepository,
    private readonly _eventPublisher: IEventPublisher,
  ) {}
  public async execute(input: {
    userId: string;
  }): Promise<IBlockUserResponseDto | void> {
    try {
      const check = await this.repository.findById(input.userId);
      if (check) {
        const data = await this.repository.block(check);
        if (data) {
          // announce the block as part of the business transaction (this
          // lived in the controller before — presentation must not publish)
          await this._eventPublisher.userBlocked({
            _id: data._id!,
            isBlock: data.isBlock!,
          });
          const userDto = mapUserToBlockUserDto(data)
          return userDto;
        }
      } else {
        throw new BadRequestError(ErrorMessages.USER_NOT_FOUND);
      }
    } catch (error) {
      logger.error({ useCase: "blockUser", err: error }, "blockUser failed");
      throw error;
    }
  }
}
