import { IChangeEmailResponseDto } from "../../../dtos/user/ChangeEmailResponseDto";
import { Iuser } from "../../../../domain/entities/user";

export interface IChangeEmail {
    execute(input: {
        userId: string,
        email: string,
        otp: string,
    }): Promise<IChangeEmailResponseDto | void>
}