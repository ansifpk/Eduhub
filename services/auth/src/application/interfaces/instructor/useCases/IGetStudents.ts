import { ILoginUserResponseDto } from "../../../dtos/user/LoginUserResponseDto ";


export interface IGetStudents {
    execute():Promise<ILoginUserResponseDto[]| void>
}