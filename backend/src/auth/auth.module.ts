import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
// Importante: Caminho correto para o módulo de usuários
import { UsersModule } from '../modules/users/users.module'; 
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    UsersModule, // Permite usar o UsersService
    PassportModule,
    // Configuração do JWT (Token)
    JwtModule.register({
      secret: 'chave-secreta-do-reveworks-2026', // Em produção, use variáveis de ambiente (.env)
      signOptions: { expiresIn: '7d' }, // Token dura 7 dias
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
})
export class AuthModule {}