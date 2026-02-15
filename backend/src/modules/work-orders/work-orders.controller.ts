import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { WorkOrdersService } from './work-orders.service';

@Controller('work-orders')
export class WorkOrdersController {
  constructor(private readonly workOrdersService: WorkOrdersService) {}

  @Get()
  findAll() {
    return this.workOrdersService.findAll();
  }

  // NOVA ROTA: Buscar apenas solicitações pendentes
  @Get('requests/pending')
  findPending() {
    return this.workOrdersService.findPendingRequests();
  }

  @Get('asset/:assetId')
  findByAsset(@Param('assetId') assetId: string) {
    return this.workOrdersService.findByAsset(assetId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.workOrdersService.findById(Number(id));
  }

  @Post()
  create(@Body() body: any) {
    return this.workOrdersService.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.workOrdersService.update(id, body);
  }

  // NOVA ROTA: Aprovar Solicitação
  @Patch(':id/approve')
  approve(@Param('id') id: string, @Body() body: { technicianId?: string, priority?: string }) {
    return this.workOrdersService.approveRequest(id, body);
  }

  // NOVA ROTA: Rejeitar Solicitação
  @Patch(':id/reject')
  reject(@Param('id') id: string, @Body() body: { reason: string }) {
    return this.workOrdersService.rejectRequest(id, body.reason);
  }

  @Patch(':id/complete')
  complete(@Param('id') id: string, @Body() body: { usedParts?: any[] }) {
    return this.workOrdersService.complete(id, body.usedParts);
  }
  
  @Patch(':id/acknowledge')
  acknowledge(@Param('id') id: string, @Body() body: { technicianId: string }) {
    return this.workOrdersService.acknowledge(id, body.technicianId);
  }
  
  @Patch(':id/start')
  startWork(@Param('id') id: string) {
    return this.workOrdersService.startWork(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.workOrdersService.remove(id);
  }
}