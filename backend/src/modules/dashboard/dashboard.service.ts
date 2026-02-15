import { Injectable } from '@nestjs/common';
import { db } from '../../database/db';
import { machines, workOrders } from '../../database/schema/schema';

@Injectable()
export class DashboardService {
  async getMetrics() {
    const allMachines = await db.select().from(machines);
    const allOrders = await db.select().from(workOrders);

    const totalAssets = allMachines.length;
    const operationalCount = allMachines.filter(m => m.status === 'operational').length;
    const maintenanceCount = allMachines.filter(m => m.status === 'maintenance').length;

    // Cálculo Proporcional Real: (Operando / Total) * 100
    const globalHealth = totalAssets > 0 
      ? (operationalCount / totalAssets) * 100 
      : 100;

    // Análise por Setor com Percentual Relativo
    const sectorAnalysis = allMachines.reduce((acc: any, machine) => {
      const loc = machine.location || 'Geral';
      if (!acc[loc]) {
        acc[loc] = { sector: loc, total: 0, operational: 0, maintenance: 0 };
      }
      acc[loc].total += 1;
      if (machine.status === 'operational') acc[loc].operational += 1;
      if (machine.status === 'maintenance') acc[loc].maintenance += 1;
      
      return acc;
    }, {});

    // Converte para lista e calcula o percentual real de cada setor
    const sectorList = Object.values(sectorAnalysis).map((s: any) => ({
      ...s,
      health: ((s.operational / s.total) * 100).toFixed(0) // Agora 1 de 2 será 50%
    }));

    return {
      totalAssets,
      operational: operationalCount,
      maintenance: maintenanceCount,
      pendingOrders: allOrders.filter(o => o.status !== 'completed').length,
      globalHealth: globalHealth.toFixed(1),
      sectors: sectorList
    };
  }
}