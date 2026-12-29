import { Iuser } from "../../../../domain/entities/user";
import { IToken } from "../../../../domain/interfaces/serviceInterfaces/IJwt";

export interface IUserSignUp{
    execute(input: {user:Iuser}): Promise<string | void> 
}