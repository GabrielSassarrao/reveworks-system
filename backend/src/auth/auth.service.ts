import { Injectable, UnauthorizedException } from '@nestjs/common';
// CORREÇÃO: Caminho ajustado para encontrar o serviço dentro de modules/users
import { UsersService } from '../modules/users/users.service'; 
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService
  ) {}

  // 1. Valida se o usuário existe e se a senha bate
  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findOne(email);
    
    // Se achou usuário E a senha bate (usando bcrypt)
    if (user && await bcrypt.compare(pass, user.passwordHash)) {
      const { passwordHash, ...result } = user; // Remove a senha do retorno
      return result;
    }
    return null;
  }

  // 2. Gera o Token JWT para o login
  async login(user: any) {
    const payload = { 
      email: user.email, 
      sub: user.id, 
      role: user.role,
      name: user.name 
    };
    
    return {
      access_token: this.jwtService.sign(payload),
      user: payload
    };
  }
}