import { Iotp } from "../../../../domain/entities/otp";

export interface IVerifyOtp {
    execute(input: {
        email: string,
        otp: string
    }): Promise<void | Iotp>
}