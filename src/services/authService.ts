import { httpClient } from './httpClient'

export type User = {
  id: number
  name: string
  email: string
}

type LoginResponse = {
  token: string
  user: User
}

export const authService = {
  register: (name: string, email: string, password: string) =>
    httpClient.post<void>('/auth/register', { name, email, password }),

  login: (email: string, password: string) =>
    httpClient.post<LoginResponse>('/auth/login', { email, password }),

  activate: (token: string) =>
    httpClient.get<{ message: string }>(`/auth/activation/${token}`),

  getUsers: () => httpClient.get<User[]>('/users'),
}
