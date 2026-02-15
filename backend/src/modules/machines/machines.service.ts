import { Injectable, BadRequestException } from '@nestjs/common';
import { db } from '../../database/db';
import { machines, workOrders, maintenancePlans } from '../../database/schema/schema';
import { eq } from 'drizzle-orm';

@Injectable()
export class MachinesService {
  async findAll() {
    return await db.select().from(machines);
  }

  async findOne(id: string) {
    const [machine] = await db.select().from(machines).where(eq(machines.id, Number(id)));
    if (!machine) return null;

    const orders = await db.select().from(workOrders).where(eq(workOrders.assetId, Number(id)));
    const hasOpenOrder = orders.some(o => o.status !== 'completed');
    
    return { 
      ...machine, 
      status: hasOpenOrder ? 'maintenance' : 'operational', 
      health: hasOpenOrder ? 0 : 100 
    };
  }

  async create(data: any) {
    // CORREÇÃO CRÍTICA: Converte string para Date explicitamente
    const [result] = await db.insert(machines).values({
      name: data.name,
      type: data.type,
      tag: data.tag,
      location: data.location,
      image: data.image,
      lastMaintenance: data.lastMaintenance ? new Date(data.lastMaintenance) : new Date(),
      status: data.status || 'operational',
    });
    
    const [created] = await db.select().from(machines).where(eq(machines.id, result.insertId));
    return created;
  }

  async remove(id: string) {
    const idNum = Number(id);
    try {
      await db.delete(maintenancePlans).where(eq(maintenancePlans.assetId, idNum));
      await db.delete(machines).where(eq(machines.id, idNum));
      return { message: 'Máquina deletada com sucesso' };
    } catch (error) {
      throw new BadRequestException('Não é possível deletar: existem Ordens de Serviço vinculadas.');
    }
  }
}