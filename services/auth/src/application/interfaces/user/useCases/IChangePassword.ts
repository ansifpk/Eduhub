
export interface IChangePassword {
    // void on success; throws on unknown email / weak password / failed write
    execute(input: { email:string,
        password:string,
        confirmPassword:string}
      ): Promise<void>
}
