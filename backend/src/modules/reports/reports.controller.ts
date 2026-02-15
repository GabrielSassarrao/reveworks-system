import { Controller, Get, Param, Res, Query } from '@nestjs/common';
import { ReportsService } from './reports.service';
import type { Response } from 'express';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('work-orders/:id')
  async downloadWorkOrder(@Param('id') id: string, @Res() res: Response) {
    return this.reportsService.generateWorkOrderPdf(id, res);
  }

  @Get('machine/:id')
  async downloadMachineHistory(@Param('id') id: string, @Res() res: Response) {
    return this.reportsService.generateMachineHistoryPdf(id, res);
  }

  // AGORA ACEITA FILTROS: ?priority=high&technicianId=1
  @Get('general')
  async downloadGeneralReport(
    @Res() res: Response,
    @Query('priority') priority?: string,
    @Query('technicianId') technicianId?: string,
    @Query('assetId') assetId?: string
  ) {
    return this.reportsService.generateGeneralReportPdf(res, { priority, technicianId, assetId });
  }
}