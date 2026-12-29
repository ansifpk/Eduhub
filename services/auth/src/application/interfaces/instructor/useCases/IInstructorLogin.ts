import { ILoginUserResponseDto } from "../../../dtos/user/LoginUserResponseDto ";
import { IToken } from "../../../../domain/interfaces/serviceInterfaces/IJwt";

export interface IInstructorLogin {
    execute(input: {
    email: string;
    password: string;
  }):Promise<{ instructor: ILoginUserResponseDto; token: IToken; }| void>
}