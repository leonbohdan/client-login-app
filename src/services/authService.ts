import { httpClient } from "./httpClient";

export type User = {
  id: number;
  name: string;
  email: string;
  activationToken?: string | null;
};

export type LoginResponse = {
  accessToken: string;
  user: User;
};

export const authService = {
  register: (name: string, email: string, password: string) =>
    httpClient.post<void>("/auth/register", { name, email, password }),

  login: (email: string, password: string) =>
    httpClient.post<LoginResponse>("/auth/login", { email, password }),

  activate: (activationToken: string) =>
    httpClient.get<{ message: string }>(`/auth/activation/${activationToken}`),

  getUsers: () => httpClient.get<User[]>("/users"),

  refresh: () => httpClient.get<LoginResponse>("/auth/refresh"),

  logout: () => httpClient.post<void>("/auth/logout", {}),

  forgotPassword: (email: string) =>
    httpClient.post<void>("/auth/reset-password", { email }),

  resetPassword: (resetToken: string, password: string, confirmation: string) =>
    httpClient.post<void>(`/auth/reset-password/${resetToken}`, { password, confirmation }),

  checkResetToken: (resetToken: string) =>
    httpClient.get<{ message: string }>(`/auth/reset-password/${resetToken}`),

  updateName: (userId: string, name: string) =>
    httpClient.patch<User>(`/users/${userId}`, { name }),

  updatePassword: (
    userId: string,
    currentPassword: string,
    newPassword: string,
    confirmNewPassword: string,
  ) =>
    httpClient.patch<User>(`/users/${userId}`, {
      currentPassword,
      newPassword,
      confirmNewPassword,
    }),

  updateEmail: (userId: string, password: string, newEmail: string, confirmNewEmail: string) =>
    httpClient.patch<User>(`/users/${userId}`, { password, newEmail, confirmNewEmail }),
};

