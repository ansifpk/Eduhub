
export interface IForgetPassword {
    // void on success; throws BadRequestError(EMAIL_NOT_REGISTERED) otherwise —
    // no user data or OTP ever leaves the use case
    execute(input: {email:string}): Promise<void>
}
