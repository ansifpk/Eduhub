import { ILoginUserResponseDto } from "../../../dtos/user/LoginUserResponseDto ";
import { IToken } from "../../../../domain/interfaces/serviceInterfaces/IJwt";

export interface ICreateUser {
    execute(input:{token: string, otp: string}): Promise<{ user: ILoginUserResponseDto; tokens: IToken } | void>
}
