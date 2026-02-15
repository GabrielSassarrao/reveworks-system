import { Injectable, ConflictException } from '@nestjs/common';
import { db } from '../../database/db';
import { users } from '../../database/schema/schema';
import { eq } from 'drizzle-orm';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  
  async findAll() {
    return await db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      isActive: users.isActive
    }).from(users);
  }

  async findOne(email: string) {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async findById(id: number) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async create(data: any) {
    const existing = await this.findOne(data.email);
    if (existing) throw new ConflictException('Email já cadastrado');

    const hashedPassword = await bcrypt.hash(data.password, 10);

    await db.insert(users).values({
      name: data.name,
      email: data.email,
      passwordHash: hashedPassword,
      role: data.role || 'operator',
      phone: data.phone,
    });

    return { message: 'Usuário criado com sucesso' };
  }

  // --- FUNÇÃO MÁGICA PARA CRIAR EQUIPE DE TESTE ---
  async seedTeam() {
    const password = await bcrypt.hash('123456', 10);
    
    const team = [
      { name: 'Carlos Manutenção', email: 'carlos@reve.com', role: 'technician' },
      { name: 'Ana Elétrica', email: 'ana@reve.com', role: 'technician' },
      { name: 'Roberto Mecânico', email: 'roberto@reve.com', role: 'technician' },
      { name: 'Gestor Geral', email: 'gestor@reve.com', role: 'manager' }
    ];

    let createdCount = 0;

    for (const member of team) {
      const existing = await this.findOne(member.email);
      if (!existing) {
        await db.insert(users).values({
          name: member.name,
          email: member.email,
          passwordHash: password,
          role: member.role,
          isActive: true
        });
        createdCount++;
      }
    }
    return { message: `${createdCount} usuários de teste criados! (Senha: 123456)` };
  }
}