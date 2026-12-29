import { ILoginUserResponseDto } from "../../../dtos/user/LoginUserResponseDto ";
import { IToken } from "../../../../domain/interfaces/serviceInterfaces/IJwt";

export interface IAdminLogin {
    execute(input: {
    email: string;
    password: string;
  }):Promise<{ token:IToken, admin:ILoginUserResponseDto }| void>
}