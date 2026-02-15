import { Injectable } from '@nestjs/common';
import { db } from '../../database/db';
import { workOrders, machines } from '../../database/schema/schema';
import { eq, and, gte } from 'drizzle-orm';

@Injectable()
export class MetricsService {

  async calculateAssetMetrics(assetId: string, days: number = 30) {
    const idNum = Number(assetId);
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const history = await db.select().from(workOrders)
      .where(and(
        eq(workOrders.assetId, idNum),
        eq(workOrders.status, 'completed'),
        // CORREÇÃO: Date direto
        gte(workOrders.completedAt, startDate) 
      ));

    let totalRepairTime = 0; 
    let totalAckTime = 0; 
    let failuresCount = 0;

    history.forEach(os => {
        if (os.type === 'corrective') {
            failuresCount++;
            totalRepairTime += (os.repairTimeMinutes || 0);
            totalAckTime += (os.waitingTimeMinutes || 0);
        }
    });

    const mttrHours = failuresCount > 0 
        ? (totalRepairTime / failuresCount) / 60 
        : 0;

    const mttaMinutes = failuresCount > 0 
        ? (totalAckTime / failuresCount) 
        : 0;

    const totalPeriodHours = days * 24;
    const totalDowntimeHours = totalRepairTime / 60;
    const operatingTime = totalPeriodHours - totalDowntimeHours;

    const mtbfHours = failuresCount > 0 
        ? operatingTime / failuresCount 
        : operatingTime; 

    const availability = (operatingTime / totalPeriodHours) * 100;

    return {
        assetId: idNum,
        periodDays: days,
        totalFailures: failuresCount,
        mtbf: Number(mtbfHours.toFixed(2)),   
        mttr: Number(mttrHours.toFixed(2)),   
        mtta: Number(mttaMinutes.toFixed(2)), 
        availability: Number(availability.toFixed(2)),
        healthScore: this.calculateHealthScore(mtbfHours, failuresCount)
    };
  }

  async calculateFleetMetrics(days: number = 30) {
    const allMachines = await db.select().from(machines);
    let totalMtbf = 0;
    let totalMttr = 0;
    let totalMtta = 0;
    let activeAssets = 0;
    let totalOperational = 0;
    let totalMaintenance = 0;

    for (const machine of allMachines) {
        if (machine.status === 'operational') totalOperational++;
        if (machine.status === 'maintenance') totalMaintenance++;

        const metrics = await this.calculateAssetMetrics(String(machine.id), days);
        
        if (metrics) {
            totalMtbf += metrics.mtbf;
            totalMttr += metrics.mttr;
            totalMtta += metrics.mtta;
            activeAssets++;
        }
    }

    const globalHealth = activeAssets > 0 
        ? Math.round((totalOperational / allMachines.length) * 100) 
        : 100;

    return {
        totalAssets: allMachines.length,
        operational: totalOperational,
        maintenance: totalMaintenance,
        globalHealth: globalHealth,
        avgMtbf: activeAssets > 0 ? (totalMtbf / activeAssets).toFixed(2) : 0,
        avgMttr: activeAssets > 0 ? (totalMttr / activeAssets).toFixed(2) : 0,
        avgMtta: activeAssets > 0 ? (totalMtta / activeAssets).toFixed(2) : 0,
    };
  }

  private calculateHealthScore(mtbf: number, failures: number): string {
      if (failures === 0) return 'Excelente';
      if (mtbf > 720) return 'Bom'; 
      if (mtbf > 168) return 'Atenção';
      return 'Crítico';
  }
}