
import { Iuser } from "../../domain/entities/user";
import { IJwt, IToken } from "../../domain/interfaces/serviceInterfaces/IJwt";
import { IEventPublisher } from "../../domain/interfaces/serviceInterfaces/IEventPublisher";
import { BadRequestError, ErrorMessages } from "@eduhublearning/common";
import { ICreateUser } from "../interfaces/user/useCases/ICreateUser";
import { IUserRepository } from "../../domain/interfaces/user/repository/IuserRepository";
import { IOtpRepository } from "../../domain/interfaces/IOtpRepository";
import { ILoginUserResponseDto } from "../dtos/user/LoginUserResponseDto ";
import { mapUserToLoginDto } from "../mapers/user/mapUserToLoginDto";
import { logger } from "../../shared/logger";



export class CreateUser implements ICreateUser {
    constructor(
        private readonly _userRepository:IUserRepository,
        private readonly _jwtToken:IJwt,
        private readonly _otpRepository:IOtpRepository,
        private readonly _eventPublisher:IEventPublisher
    ) {}

    public async execute(input: {token: string, otp: string}): Promise<{ user: ILoginUserResponseDto; tokens: IToken } | void> {
        try {
              let decoded: Iuser;
              try {
                  decoded = (await this._jwtToken.verifyJwt(input.token)) as Iuser;
              } catch {
                  // invalid/expired verification token -> 400, not a 500
                  // TypeError from dereferencing undefined
                  throw new BadRequestError(ErrorMessages.INVALID_TOKEN);
              }
              const result = await this._otpRepository.findOtp(decoded.email);

              if (!result) {
                throw new BadRequestError(ErrorMessages.OTP_EXPIRED);
              }
        
              if (Number(result.otp) !== Number(input.otp)) {
                throw new BadRequestError(ErrorMessages.INVALID_OTP);
              }
        
              const user = (await this._userRepository.create(decoded)) as Iuser
              const tokens = (await this._jwtToken.createAccessAndRefreashToken(
                user._id!
              )) as IToken;
        
              if (tokens) {
                await this._otpRepository.deleteOtp(decoded.email);
                // announce the new user from here: the raw entity (password
                // hash, createdAt) is only visible inside the use case, and
                // publishing is application work — not the controller's
                await this._eventPublisher.userCreated({
                  _id: user._id! as string,
                  name: user.name as string,
                  email: user.email as string,
                  isInstructor: user.isInstructor! as boolean,
                  password: user.password,
                  createdAt: user.createdAt!,
                });
                // boundary contract: hand the presentation layer a DTO, never
                // the entity (no password hash leaves the application layer)
                return { user: mapUserToLoginDto(user), tokens };
              }
            } catch (err) {
              logger.error({ useCase: "createUser", err: err }, "createUser failed");
              throw err;
            }
    }
    
}