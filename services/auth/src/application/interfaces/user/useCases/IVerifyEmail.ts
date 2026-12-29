
export interface IVerifyEmail{
    // void on success — deliberately does NOT echo the OTP back (it belongs
    // to the mailbox only); throws on unknown user or wrong/expired OTP
    execute(input: {userId:string,email:string}): Promise<void>
}
