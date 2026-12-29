import { BadRequestError, ErrorMessages, ForbiddenError } from "@eduhublearning/common";
import { IJwt, IToken } from "../../domain/interfaces/serviceInterfaces/IJwt";
import { IUserRepository } from "../../domain/interfaces/user/repository/IuserRepository";
import { IHashPassword } from "../../domain/interfaces/serviceInterfaces/IHashPassword";
import { ILoginUser } from "../interfaces/user/useCases/ILoginUser";
import { mapUserToLoginDto } from "../mapers/user/mapUserToLoginDto";
import { ILoginUserResponseDto } from "../dtos/user/LoginUserResponseDto ";
import { logger } from "../../shared/logger";



export class LoginUser implements ILoginUser {
    constructor(
        public readonly _userRepository:IUserRepository,
        public readonly _encrypt:IHashPassword,
        public readonly _jwtToken:IJwt,
    ) {
        
    }
    public async execute(input: {email:string,
        password:string}): Promise<{ user: ILoginUserResponseDto; token: IToken } | void> {

        try {
              const user = await this._userRepository.findByEmail(input.email);
        
              if (!user) {
                throw new BadRequestError(ErrorMessages.INVALID_CREDENCIALS);
              }
              if (user.isBlock == true) {
                throw new ForbiddenError();
              }
        
              const checkPassword = await this._encrypt.comparePassword(
                input.password,
                user.password
              );
        
              if (!checkPassword) {
                throw new BadRequestError(ErrorMessages.INVALID_CREDENCIALS);
              }
        
              const token: any = await this._jwtToken.createAccessAndRefreashToken(
                user._id as string
              ); 

              // Dto Maping user datas;

              const userDto = mapUserToLoginDto(user)
              return { token, user:userDto };
            } catch (err) {
              logger.error({ useCase: "loginUser", err: err }, "loginUser failed");
             throw err;
            }

    }
}