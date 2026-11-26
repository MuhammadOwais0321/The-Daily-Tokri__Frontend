export type UserRole = "ADMIN" | "CUSTOMER";

export interface IAuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  isActive: boolean;
  isEmailVerified?: boolean;
  createdAt?: string;
}

export interface ILoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface IRegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface IRegisterResponse {
  message: string;
  user: IAuthUser;
}

export interface ILoginResponse {
  accessToken: string;
  user: IAuthUser;
}

export interface IVerifyEmailPayload {
  email: string;
  code: string;
}

export interface IEmailOnlyPayload {
  email: string;
}

export interface IResetPasswordPayload {
  email: string;
  code: string;
  newPassword: string;
}

export interface IChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface IMessageResponse {
  message: string;
}
