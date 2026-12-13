export interface IRegisterUserDto {
  name: string;
  email: string;
  password: string;
}

export interface ILoginUserDto {
  email: string;
  password: string;
}

export interface IUserProfileDto {
  _id: string;
  name: string;
  email: string;
}
