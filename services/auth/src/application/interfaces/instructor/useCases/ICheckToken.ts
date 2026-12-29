import { IToken } from "../../../../domain/interfaces/serviceInterfaces/IJwt";

export interface ICheckToken {
    execute(input: {
    tocken: string;
  }):Promise<IToken| void>
}