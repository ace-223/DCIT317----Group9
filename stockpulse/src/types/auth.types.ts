export type UserRole = 'admin' | 'attendant'

export interface AuthUser {
  id: string
  email: string
  fullName: string
  role: UserRole
}
