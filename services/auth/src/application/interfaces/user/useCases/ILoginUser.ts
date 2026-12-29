import { ILoginUserResponseDto } from "../../../dtos/user/LoginUserResponseDto ";
import { IToken } from "../../../../domain/interfaces/serviceInterfaces/IJwt";

export interface ILoginUser {
   execute(input: {email:string,
           password:string}): Promise<{ user: ILoginUserResponseDto; token: IToken } | void>
}