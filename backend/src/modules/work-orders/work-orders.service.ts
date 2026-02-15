import { Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../../database/db';
import { workOrders, machines, parts, workOrderParts, users } from '../../database/schema/schema';
import { eq, and, ne, count, desc, sql } from 'drizzle-orm';

@Injectable()
export class WorkOrdersService {
  
  async findAll() {
    const orders = await db.select({
      id: workOrders.id,
      orderNumber: workOrders.orderNumber,
      title: workOrders.title,
      description: workOrders.description,
      status: workOrders.status,
      priority: workOrders.priority,
      type: workOrders.type,
      technician: users.name,
      technicianId: workOrders.technicianId,
      assetId: workOrders.assetId,
      assetName: machines.name,
      openedAt: workOrders.openedAt,
      acknowledgedAt: workOrders.acknowledgedAt,
      startedAt: workOrders.startedAt,
      completedAt: workOrders.completedAt,
    })
    .from(workOrders)
    .leftJoin(users, eq(workOrders.technicianId, users.id))
    .leftJoin(machines, eq(workOrders.assetId, machines.id))
    .orderBy(desc(workOrders.openedAt));

    return orders;
  }

  async findPendingRequests() {
    return await db.select({
      id: workOrders.id,
      orderNumber: workOrders.orderNumber,
      title: workOrders.title,
      description: workOrders.description,
      status: workOrders.status,
      priority: workOrders.priority,
      assetName: machines.name,
      requester: users.name, 
      openedAt: workOrders.openedAt,
    })
    .from(workOrders)
    .leftJoin(machines, eq(workOrders.assetId, machines.id))
    .leftJoin(users, eq(workOrders.technicianId, users.id)) 
    .where(eq(workOrders.status, 'requested'))
    .orderBy(desc(workOrders.openedAt));
  }

  async approveRequest(id: string, data: { technicianId?: string, priority?: string }) {
    await db.update(workOrders).set({
      status: 'open',
      priority: data.priority || 'medium',
      technicianId: data.technicianId ? Number(data.technicianId) : null,
      acknowledgedAt: new Date()
    }).where(eq(workOrders.id, Number(id)));

    const [order] = await db.select().from(workOrders).where(eq(workOrders.id, Number(id)));
    if (order && order.assetId) {
       await db.update(machines).set({ status: 'maintenance' }).where(eq(machines.id, order.assetId));
    }

    return { message: 'Solicitação aprovada com sucesso' };
  }

  async rejectRequest(id: string, reason: string) {
    await db.update(workOrders).set({
      status: 'rejected',
      description: sql`CONCAT(${workOrders.description}, '\n\n[REJEITADO]: ', ${reason})`, 
      acknowledgedAt: new Date()
    }).where(eq(workOrders.id, Number(id)));
    return { message: 'Solicitação rejeitada' };
  }

  async findByAsset(assetId: string) {
    const orders = await db.select({
      id: workOrders.id,
      orderNumber: workOrders.orderNumber,
      title: workOrders.title,
      description: workOrders.description,
      status: workOrders.status,
      priority: workOrders.priority,
      type: workOrders.type,
      technician: users.name,
      technicianId: workOrders.technicianId,
      assetId: workOrders.assetId,
      openedAt: workOrders.openedAt,
      acknowledgedAt: workOrders.acknowledgedAt,
      startedAt: workOrders.startedAt,
      completedAt: workOrders.completedAt,
    })
    .from(workOrders)
    .leftJoin(users, eq(workOrders.technicianId, users.id))
    .where(eq(workOrders.assetId, Number(assetId)));
    return orders;
  }

  async findById(id: number) {
    const [order] = await db.select().from(workOrders).where(eq(workOrders.id, id));
    return order;
  }

  async create(data: any) {
    const generatedNumber = `OS-${Math.floor(1000 + Math.random() * 9000)}`;
    const statusInicial = data.status || 'requested';

    if (statusInicial !== 'requested' && data.assetId) {
        await db.update(machines).set({ status: 'maintenance' }).where(eq(machines.id, data.assetId));
    }

    const techId = data.technicianId ? Number(data.technicianId) : null;

    const [result] = await db.insert(workOrders).values({
      assetId: data.assetId ? Number(data.assetId) : null,
      title: data.title,
      description: data.description,
      technicianId: techId,
      priority: data.priority || 'medium',
      type: data.type || 'corrective',
      orderNumber: generatedNumber,
      openedAt: new Date(),
      status: statusInicial,
      startedAt: statusInicial === 'open' ? new Date() : null 
    });

    return this.findById(result.insertId);
  }

  async acknowledge(id: string, technicianId: string) {
    const idNum = Number(id);
    const order = await this.findById(idNum);
    if (!order) throw new NotFoundException('OS não encontrada');

    const now = new Date();
    let mtta = 0;
    if (order.openedAt) {
        const opened = order.openedAt instanceof Date ? order.openedAt : new Date(order.openedAt);
        mtta = Math.ceil((now.getTime() - opened.getTime()) / 60000);
    }

    await db.update(workOrders).set({
      status: 'open',
      technicianId: Number(technicianId),
      acknowledgedAt: now,
      waitingTimeMinutes: mtta,
      type: 'corrective'
    }).where(eq(workOrders.id, idNum));

    if (order.assetId) {
        await db.update(machines).set({ status: 'maintenance' }).where(eq(machines.id, order.assetId));
    }

    return this.findById(idNum);
  }

  async startWork(id: string) {
    const idNum = Number(id);
    await db.update(workOrders).set({
      status: 'in_progress',
      startedAt: new Date()
    }).where(eq(workOrders.id, idNum));
    return this.findById(idNum);
  }

  async update(id: string, data: any) {
    const idNum = Number(id);
    if (data.technicianId) {
      await db.update(workOrders).set({ technicianId: Number(data.technicianId) }).where(eq(workOrders.id, idNum));
    }
    return { message: 'Atualizado' };
  }

  async complete(id: string, usedParts?: { partId: string, quantity: number }[]) {
    const idNum = Number(id);
    const order = await this.findById(idNum);
    if (!order) throw new NotFoundException('OS não encontrada');

    if (usedParts && usedParts.length > 0) {
        for (const item of usedParts) {
             const partId = Number(item.partId);
             const qtdUsada = Number(item.quantity);
             const [partInStock] = await db.select().from(parts).where(eq(parts.id, partId));
             if (partInStock) {
                const saldoAtual = Number(partInStock.quantity ?? 0);
                if (saldoAtual >= qtdUsada) {
                   await db.insert(workOrderParts).values({ workOrderId: idNum, partId: partId, quantityUsed: qtdUsada });
                   await db.update(parts).set({ quantity: saldoAtual - qtdUsada }).where(eq(parts.id, partId));
                }
             }
        }
    }

    const now = new Date();
    let repairMinutes = 0;
    const startTimeRaw = order.startedAt ? order.startedAt : order.openedAt;
    
    if (startTimeRaw) {
        const start = startTimeRaw instanceof Date ? startTimeRaw : new Date(startTimeRaw);
        const diffMs = now.getTime() - start.getTime();
        repairMinutes = Math.ceil(diffMs / 60000);
        if (repairMinutes < 1) repairMinutes = 1;
        const waiting = order.waitingTimeMinutes || 0; 
        repairMinutes = Math.max(1, repairMinutes - waiting);
    } else { repairMinutes = 1; }

    await db.update(workOrders).set({
      status: 'completed',
      completedAt: now,
      repairTimeMinutes: repairMinutes
    }).where(eq(workOrders.id, idNum));

    if (order.assetId) {
      const pending = await db.select({ count: count() }).from(workOrders)
        .where(and(eq(workOrders.assetId, order.assetId), ne(workOrders.status, 'completed')));
      
      if (pending[0].count === 0) {
        await db.update(machines).set({ status: 'operational' }).where(eq(machines.id, order.assetId));
      }
    }
    
    return { message: 'OS Concluída com sucesso' };
  }

  async remove(id: string) {
    const idNum = Number(id);
    await db.delete(workOrderParts).where(eq(workOrderParts.workOrderId, idNum));
    await db.delete(workOrders).where(eq(workOrders.id, idNum));
    return { message: 'Ordem de serviço deletada' };
  }
}