export class CreateUserDto {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: 'admin' | 'manager' | 'technician' | 'operator';
}