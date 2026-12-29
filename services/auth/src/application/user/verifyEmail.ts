import { BadRequestError, ErrorMessages } from "@eduhublearning/common";
import { IVerifyEmail } from "../interfaces/user/useCases/IVerifyEmail";
import { IUserRepository } from "../../domain/interfaces/user/repository/IuserRepository";
import { IOtpGenerator } from "../../domain/interfaces/serviceInterfaces/IOtpagenerator";
import { IOtpRepository } from "../../domain/interfaces/IOtpRepository";
import { ISentEmail } from "../../domain/interfaces/serviceInterfaces/ISentEmail";
import { logger } from "../../shared/logger";

export class VerifyEmail implements IVerifyEmail {
    constructor(
        private readonly _userRepository:IUserRepository,
        private readonly _otpGenerate:IOtpGenerator,
        private readonly _otpRepository:IOtpRepository,
        private readonly _sentEmail:ISentEmail,
    ) {
        
    }
    public async execute(input: {userId:string,email:string}): Promise<void> {
         try {
              if(!/^[A-Za-z0-9.%+-]+@gmail\.com$/.test(input.email)){
                throw new BadRequestError(ErrorMessages.EMAIL_VALIDATION);
              }
              const checkuser = await this._userRepository.findById(input.userId);
              if (!checkuser) {
                throw new BadRequestError(ErrorMessages.USER_NOT_FOUND);
              }
              if (checkuser.email == input.email) {
                throw new BadRequestError(ErrorMessages.OLD_AND_NEW_EMAIL_IS_SAME);
              }
              const checkEmail = await this._userRepository.findByEmail(input.email);
              if (checkEmail) {
                throw new BadRequestError(ErrorMessages.EMAIL_CONFILICT);
              }
        
              const OTP = await this._otpGenerate.createOtp();
              // OTP never logged — keep secrets out of stdout
              await this._otpRepository.createOtp(input.email, OTP);
              await this._sentEmail.sentEmailVerification(input.email, OTP);
              // deliberately does NOT return the OTP: it belongs to the inbox
              // only (the old API echoed it in the response — anyone who knew
              // userId+email could read it without ever touching the mailbox)
            } catch (error) {
              logger.error({ useCase: "verifyEmail", err: error }, "verifyEmail failed");
              throw error;
            }
    }
}