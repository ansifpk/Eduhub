import { IJwt, IToken } from "../../domain/interfaces/serviceInterfaces/IJwt";
import { ICheckToken } from "../interfaces/instructor/useCases/ICheckToken";
import { logger } from "../../shared/logger";

export class CheckTocken implements ICheckToken {
    constructor(private readonly jwt:IJwt) {
        
    }
    public async execute(input: {tocken:string}): Promise<IToken|void> {
        try {
          const decoded = await this.jwt.verifyRefreshJwt(input.tocken)
          
          if(decoded){
           const tockens =  await this.jwt.createAccessAndRefreashToken(decoded.id);
           if(tockens){
            return tockens
           }
          }
          
        } catch (error) {
          logger.error({ useCase: "checkTocken", err: error }, "checkTocken failed");
          throw error;
        }
    }
}