import { Iuser } from "../../../../domain/entities/user";
import { IToken } from "../../../../domain/interfaces/serviceInterfaces/IJwt";


export interface ITokenCheck {
    execute(input:{ tocken:string}):Promise<IToken | void>
}