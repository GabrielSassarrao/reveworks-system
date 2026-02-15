import { Injectable, Logger } from '@nestjs/common';
import { db } from '../../database/db';
import { maintenancePlans, workOrders, machines } from '../../database/schema/schema';
import { eq, lte, and } from 'drizzle-orm';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class MaintenancePlansService {
  private readonly logger = new Logger(MaintenancePlansService.name);

  async findAll() {
    const plans = await db.select({
        id: maintenancePlans.id,
        name: maintenancePlans.name,
        frequency: maintenancePlans.frequency,
        nextRun: maintenancePlans.nextRun,
        isActive: maintenancePlans.isActive,
        assetId: maintenancePlans.assetId,
        assetName: machines.name, 
        technicianId: maintenancePlans.technicianId,
        checklist: maintenancePlans.checklist,
    })
    .from(maintenancePlans)
    .leftJoin(machines, eq(maintenancePlans.assetId, machines.id));
    
    return plans;
  }

  async create(data: any) {
    const nextDate = new Date();
    
    await db.insert(maintenancePlans).values({
      name: data.name,
      assetId: Number(data.assetId),
      frequency: data.frequency,
      technicianId: data.technicianId ? Number(data.technicianId) : null,
      checklist: JSON.stringify(data.checklist || []),
      // CORREÇÃO: Date direto
      nextRun: nextDate, 
      isActive: true
    });
    return { message: 'Plano criado' };
  }

  async toggleActive(id: string) {
      const idNum = Number(id);
      const [plan] = await db.select().from(maintenancePlans).where(eq(maintenancePlans.id, idNum));
      if (plan) {
          await db.update(maintenancePlans)
              .set({ isActive: !plan.isActive })
              .where(eq(maintenancePlans.id, idNum));
      }
      return { message: 'Status alterado' };
  }

  async remove(id: string) {
      await db.delete(maintenancePlans).where(eq(maintenancePlans.id, Number(id)));
      return { message: 'Plano excluído' };
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleCron() {
    this.logger.log('Verificando planos de manutenção vencidos...');
    await this.runScheduler();
  }

  async runScheduler() {
    const now = new Date();
    
    // CORREÇÃO: Comparando Date com Date
    const overduePlans = await db.select().from(maintenancePlans)
        .where(and(
            eq(maintenancePlans.isActive, true),
            lte(maintenancePlans.nextRun, now)
        ));

    let generatedCount = 0;

    for (const plan of overduePlans) {
        const generatedNumber = `PREV-${Math.floor(1000 + Math.random() * 9000)}`;
        
        let desc = `MANUTENÇÃO PREVENTIVA AUTOMÁTICA\nPlano: ${plan.name}\n\nChecklist:\n`;
        try {
            const list = JSON.parse(plan.checklist as string);
            if (Array.isArray(list)) desc += list.map(i => `- [ ] ${i}`).join('\n');
        } catch (e) { desc += 'Verificar itens do plano.'; }

        await db.insert(workOrders).values({
            assetId: plan.assetId,
            technicianId: plan.technicianId,
            title: `Preventiva: ${plan.name}`,
            description: desc,
            priority: 'medium',
            type: 'preventive',
            status: 'requested',
            orderNumber: generatedNumber,
            // CORREÇÃO: Date direto
            openedAt: now,
        });

        const nextDate = new Date();
        switch (plan.frequency) {
            case 'daily': nextDate.setDate(nextDate.getDate() + 1); break;
            case 'weekly': nextDate.setDate(nextDate.getDate() + 7); break;
            case 'monthly': nextDate.setDate(nextDate.getDate() + 30); break;
            case 'quarterly': nextDate.setDate(nextDate.getDate() + 90); break;
            case 'yearly': nextDate.setDate(nextDate.getDate() + 365); break;
            default: nextDate.setDate(nextDate.getDate() + 7);
        }

        await db.update(maintenancePlans)
            // CORREÇÃO: Date direto
            .set({ nextRun: nextDate })
            .where(eq(maintenancePlans.id, plan.id));

        generatedCount++;
    }

    return { message: `Verificação concluída. ${generatedCount} ordens geradas.` };
  }
}