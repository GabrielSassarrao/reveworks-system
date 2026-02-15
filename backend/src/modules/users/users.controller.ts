import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
// Se tiver Guards de autenticação, mantenha. Aqui deixei público para facilitar o teste inicial.

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  // ROTA MÁGICA: Acesse /users/seed/team no navegador para criar os técnicos
  @Get('seed/team')
  seedTeam() {
    return this.usersService.seedTeam();
  }

  @Get(':email')
  findOne(@Param('email') email: string) {
    return this.usersService.findOne(email);
  }

  @Post()
  create(@Body() body: any) {
    return this.usersService.create(body);
  }
}