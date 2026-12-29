import { ILoginUserResponseDto } from "../../../dtos/user/LoginUserResponseDto ";
import { IToken } from "../../../../domain/interfaces/serviceInterfaces/IJwt";

export interface IGoogleLogin {
    execute(input: {email: string,
        name: string,
        password: string}): Promise<{ user: ILoginUserResponseDto; token: IToken } | void>
}