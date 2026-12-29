
export interface IResetPassword {
    // void on success; throws on unknown user / bad passwords / failed write
    // (never resolves without confirming the update happened)
    execute(input: {userId:string,password:string,newPassword:string,conPassword:string}): Promise<void>
}
