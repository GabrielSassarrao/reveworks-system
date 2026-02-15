import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { db } from './database/db';
import { machines, parts, users, workOrders } from './database/schema/schema';
import * as bcrypt from 'bcrypt';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  // ROTA MÁGICA QUE RESOLVE TUDO
  @Get('seed-data')
  async seedData() {
    // 1. Criar Usuário Admin (Senha: admin123)
    const hashedPassword = await bcrypt.hash('admin123', 10);
    try {
        // Tenta criar o admin. Se já existir, o banco avisa e o código continua.
        await db.insert(users).values({
            name: 'Administrador',
            email: 'admin@reveworks.com',
            passwordHash: hashedPassword,
            role: 'admin',
            isActive: true
        });
    } catch (e) {
        console.log("Admin já existe ou erro ao criar (pode ignorar se já existir)");
    }

    // 2. Criar Máquinas (se não existirem)
    const machineCount = await db.select().from(machines);
    if (machineCount.length === 0) {
      await db.insert(machines).values([
        { name: 'Torno CNC Mazak', status: 'operational', location: 'Setor A', image: 'https://placehold.co/600x400' },
        { name: 'Prensa Hidráulica 50T', status: 'maintenance', location: 'Setor B', image: 'https://placehold.co/600x400' },
        { name: 'Fresadora Universal', status: 'operational', location: 'Setor A', image: 'https://placehold.co/600x400' },
      ]);
    }

    // 3. Criar Peças (se não existirem)
    const partCount = await db.select().from(parts);
    if (partCount.length === 0) {
      await db.insert(parts).values([
        { name: 'Rolamento SKF 6205', sku: 'ROL-6205', quantity: 20, minQuantity: 5 },
        { name: 'Óleo Hidráulico 68', sku: 'OLE-68', quantity: 2, minQuantity: 10 },
        { name: 'Correia V A-34', sku: 'COR-A34', quantity: 15, minQuantity: 5 },
      ]);
    }

    return { message: 'SUCESSO! Admin (admin123) e dados criados.' };
  }
}