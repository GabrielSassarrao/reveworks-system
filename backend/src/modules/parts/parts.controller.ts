import { Controller, Get, Post, Body, Patch, Param, Delete, HttpException, HttpStatus } from '@nestjs/common';
import { PartsService } from './parts.service';

@Controller('parts')
export class PartsController {
  constructor(private readonly partsService: PartsService) {}

  @Get()
  findAll() {
    return this.partsService.findAll();
  }

  @Post()
  async create(@Body() body: any) {
    try {
      return await this.partsService.create(body);
    } catch (error: any) {
      if (error.message === 'SKU_ALREADY_EXISTS') {
        throw new HttpException('Este SKU já está cadastrado no sistema.', HttpStatus.CONFLICT);
      }
      throw new HttpException('Erro interno ao salvar peça.', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.partsService.update(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    try {
      return await this.partsService.remove(id);
    } catch (error) {
      throw new HttpException('Não foi possível deletar: peça já utilizada em Ordens de Serviço.', HttpStatus.BAD_REQUEST);
    }
  }

  @Get('seed')
  async seed() {
    try {
      await this.partsService.create({ name: 'Rolamento Principal', sku: 'ROL-001', quantity: 20, minQuantity: 5 });
      return { message: 'Dados iniciais criados!' };
    } catch (e) {
      return { message: 'Seed já executado ou erro no banco.' };
    }
  }
}