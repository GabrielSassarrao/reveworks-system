import { Controller, Get, Param, Query } from '@nestjs/common';
import { MetricsService } from './metrics.service';

@Controller('metrics')
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Get('assets/:id')
  getAssetMetrics(@Param('id') id: string, @Query('days') days?: string) {
    return this.metricsService.calculateAssetMetrics(id, Number(days || 30));
  }

  @Get('fleet/summary')
  getFleetSummary(@Query('days') days?: string) {
    return this.metricsService.calculateFleetMetrics(Number(days || 30));
  }
}