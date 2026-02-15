import { Injectable, NotFoundException } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { Response } from 'express';
import { db } from '../../database/db';
import { workOrders, workOrderParts, parts, users, machines } from '../../database/schema/schema';
import { eq, desc, and, SQL } from 'drizzle-orm';

@Injectable()
export class ReportsService {

  async generateWorkOrderPdf(id: string, res: Response) {
    const orderId = Number(id);
    
    const [order] = await db.select({
      number: workOrders.orderNumber,
      title: workOrders.title,
      description: workOrders.description,
      status: workOrders.status,
      priority: workOrders.priority,
      type: workOrders.type,
      openedAt: workOrders.openedAt,
      completedAt: workOrders.completedAt,
      technician: users.name,
      asset: machines.name,
      location: machines.location,
      tag: machines.tag
    })
    .from(workOrders)
    .leftJoin(users, eq(workOrders.technicianId, users.id))
    .leftJoin(machines, eq(workOrders.assetId, machines.id))
    .where(eq(workOrders.id, orderId));

    if (!order) throw new NotFoundException('OS não encontrada');

    const usedParts = await db.select({
      name: parts.name,
      sku: parts.sku,
      qty: workOrderParts.quantityUsed
    })
    .from(workOrderParts)
    .leftJoin(parts, eq(workOrderParts.partId, parts.id))
    .where(eq(workOrderParts.workOrderId, orderId));

    const doc = new PDFDocument({ margin: 30, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=OS-${order.number}.pdf`);
    doc.pipe(res);

    this.drawHeader(doc, `ORDEM DE SERVIÇO: ${order.number}`);

    doc.rect(30, 90, 535, 110).fillAndStroke('#F8FAFC', '#E2E8F0');
    doc.fillColor('#0F172A');
    
    doc.fontSize(9).font('Helvetica-Bold').text('EQUIPAMENTO / ATIVO', 40, 100);
    doc.font('Helvetica').text(`${order.asset || 'N/A'}  (${order.tag || '-'})`, 40, 115);

    doc.font('Helvetica-Bold').text('LOCALIZAÇÃO', 300, 100);
    doc.font('Helvetica').text(order.location || 'N/A', 300, 115);

    doc.font('Helvetica-Bold').text('TÉCNICO RESPONSÁVEL', 40, 140);
    doc.font('Helvetica').text(order.technician || 'Não Atribuído', 40, 155);

    doc.font('Helvetica-Bold').text('ABERTURA', 300, 140);
    // CORREÇÃO: Usando o objeto Date direto
    const dateStr = order.openedAt ? new Date(order.openedAt).toLocaleString('pt-BR') : '-';
    doc.font('Helvetica').text(dateStr, 300, 155);

    this.drawBadge(doc, (order.status || '').toUpperCase(), 450, 100, order.status === 'completed' ? '#DCFCE7' : '#FEF3C7', order.status === 'completed' ? '#166534' : '#D97706');
    this.drawBadge(doc, (order.priority || '').toUpperCase(), 450, 140, order.priority === 'urgent' ? '#FEE2E2' : '#EFF6FF', order.priority === 'urgent' ? '#991B1B' : '#1E40AF');

    doc.moveDown(6);

    doc.font('Helvetica-Bold').fontSize(11).fillColor('#0F172A').text('DESCRIÇÃO DO PROBLEMA', 30, 230);
    doc.rect(30, 245, 535, 80).stroke('#E2E8F0');
    doc.font('Helvetica').fontSize(10).fillColor('#334155').text(order.description || 'Sem descrição.', 40, 255, { width: 515 });

    doc.font('Helvetica-Bold').fontSize(11).fillColor('#0F172A').text('MATERIAIS E PEÇAS UTILIZADAS', 30, 350);
    let y = 370;
    
    doc.rect(30, y, 535, 25).fill('#1E293B');
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(9);
    doc.text('ITEM / PEÇA', 40, y + 8);
    doc.text('CÓDIGO (SKU)', 350, y + 8);
    doc.text('QTD', 500, y + 8);
    
    y += 25;
    doc.fillColor('#334155').font('Helvetica');

    if (usedParts.length > 0) {
        usedParts.forEach((part, index) => {
            if (index % 2 === 0) doc.rect(30, y, 535, 25).fill('#F1F5F9');
            doc.fillColor('#334155');
            doc.text(part.name || 'N/A', 40, y + 8);
            doc.text(part.sku || 'N/A', 350, y + 8);
            doc.text(String(part.qty), 500, y + 8);
            y += 25;
        });
    } else {
        doc.rect(30, y, 535, 25).stroke('#E2E8F0');
        doc.text('Nenhum material utilizado nesta manutenção.', 40, y + 8);
        y += 25;
    }

    y = 700;
    doc.strokeColor('#94A3B8').lineWidth(1);
    
    doc.moveTo(40, y).lineTo(250, y).stroke();
    doc.fontSize(10).fillColor('#64748B').text('Assinatura do Técnico', 40, y + 10);

    doc.moveTo(320, y).lineTo(530, y).stroke();
    doc.text('Visto do Supervisor', 320, y + 10);

    doc.end();
  }

  async generateMachineHistoryPdf(id: string, res: Response) {
    const machineId = Number(id);

    const [machine] = await db.select().from(machines).where(eq(machines.id, machineId));
    if (!machine) throw new NotFoundException('Máquina não encontrada');

    const history = await db.select({
      number: workOrders.orderNumber,
      title: workOrders.title,
      status: workOrders.status,
      openedAt: workOrders.openedAt,
      technician: users.name
    })
    .from(workOrders)
    .leftJoin(users, eq(workOrders.technicianId, users.id))
    .where(eq(workOrders.assetId, machineId))
    .orderBy(desc(workOrders.openedAt));

    const doc = new PDFDocument({ margin: 30, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Historico-${machine.name}.pdf`);
    doc.pipe(res);

    this.drawHeader(doc, `HISTÓRICO: ${machine.name.toUpperCase()}`);

    doc.fontSize(10).fillColor('#475569').text(`Localização: ${machine.location || 'N/A'}  |  TAG: ${machine.tag || 'N/A'}`, 30, 80);

    let y = 110;
    doc.rect(30, y, 535, 25).fill('#1E293B');
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(9);
    doc.text('DATA', 40, y + 8);
    doc.text('OS', 110, y + 8);
    doc.text('TÍTULO', 180, y + 8);
    doc.text('TÉCNICO', 380, y + 8);
    doc.text('STATUS', 480, y + 8);

    y += 25;
    doc.fillColor('#334155').font('Helvetica');

    history.forEach((os, i) => {
        if (i % 2 === 0) doc.rect(30, y, 535, 25).fill('#F8FAFC');
        doc.fillColor('#334155');
        
        // CORREÇÃO: Date direto
        const data = os.openedAt ? new Date(os.openedAt).toLocaleDateString('pt-BR') : '-';
        doc.text(data, 40, y + 8);
        doc.text(os.number, 110, y + 8);
        doc.text(os.title.substring(0, 35), 180, y + 8);
        doc.text((os.technician || '-').substring(0, 15), 380, y + 8);
        
        if (os.status === 'completed') doc.fillColor('#166534'); 
        else doc.fillColor('#D97706');
        
        doc.text((os.status || '').toUpperCase(), 480, y + 8);
        y += 25;
    });

    doc.end();
  }

  async generateGeneralReportPdf(res: Response, filters: { priority?: string, technicianId?: string, assetId?: string }) {
    
    let query = db.select({
      number: workOrders.orderNumber,
      asset: machines.name,
      status: workOrders.status,
      type: workOrders.type,
      priority: workOrders.priority,
      technician: users.name,
      openedAt: workOrders.openedAt
    })
    .from(workOrders)
    .leftJoin(machines, eq(workOrders.assetId, machines.id))
    .leftJoin(users, eq(workOrders.technicianId, users.id));

    const conditions: SQL[] = [];

    if (filters.priority && filters.priority !== 'all') conditions.push(eq(workOrders.priority, filters.priority));
    if (filters.technicianId && filters.technicianId !== 'all') conditions.push(eq(workOrders.technicianId, Number(filters.technicianId)));
    if (filters.assetId && filters.assetId !== 'all') conditions.push(eq(workOrders.assetId, Number(filters.assetId)));

    // @ts-ignore
    let finalQuery = conditions.length > 0 ? query.where(and(...conditions)) : query;

    const allOrders = await finalQuery.orderBy(desc(workOrders.openedAt));

    const doc = new PDFDocument({ margin: 30, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Relatorio-Geral.pdf`);
    doc.pipe(res);

    this.drawHeader(doc, 'RELATÓRIO GERAL DE MANUTENÇÃO');

    doc.fontSize(8).fillColor('#64748B').text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 30, 65);
    
    const total = allOrders.length;
    doc.fontSize(10).fillColor('#0F172A').font('Helvetica-Bold').text(`Total de Registros: ${total}`, 450, 65, { align: 'right' });

    let y = 90;
    
    doc.rect(30, y, 535, 25).fill('#1E293B');
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(8);
    
    doc.text('DATA', 35, y + 8);       
    doc.text('OS #', 90, y + 8);
    doc.text('MÁQUINA', 140, y + 8);
    doc.text('TÉCNICO', 280, y + 8);
    doc.text('PRIORIDADE', 390, y + 8);
    doc.text('STATUS', 470, y + 8);

    y += 25;
    doc.font('Helvetica').fontSize(8);

    allOrders.forEach((os, i) => {
       if (i % 2 === 0) doc.rect(30, y, 535, 20).fill('#F8FAFC');
       
       doc.fillColor('#334155');
       // CORREÇÃO: Date direto
       const dateStr = os.openedAt ? new Date(os.openedAt).toLocaleDateString('pt-BR') : '-';
       doc.text(dateStr, 35, y + 6);

       doc.font('Helvetica-Bold').text(os.number, 90, y + 6);
       
       doc.font('Helvetica').text((os.asset || 'Geral').substring(0, 22), 140, y + 6);
       doc.text((os.technician || '-').substring(0, 18), 280, y + 6);

       const priority = (os.priority || '').toUpperCase();
       if (priority === 'URGENT' || priority === 'HIGH') doc.fillColor('#DC2626'); 
       else doc.fillColor('#334155');
       doc.text(priority, 390, y + 6);

       const status = (os.status || '').toUpperCase();
       if (status === 'COMPLETED') doc.fillColor('#166534'); 
       else if (status === 'REQUESTED') doc.fillColor('#CA8A04'); 
       else doc.fillColor('#2563EB'); 
       
       doc.text(status, 470, y + 6);

       y += 20;
       
       if (y > 750) {
           doc.addPage();
           y = 50;
           doc.rect(30, y, 535, 25).fill('#1E293B');
           doc.fillColor('#FFFFFF').font('Helvetica-Bold');
           doc.text('DATA', 35, y + 8);
           doc.text('OS #', 90, y + 8);
           doc.text('MÁQUINA', 140, y + 8);
           doc.text('TÉCNICO', 280, y + 8);
           doc.text('PRIORIDADE', 390, y + 8);
           doc.text('STATUS', 470, y + 8);
           y += 25;
           doc.font('Helvetica');
       }
    });

    doc.end();
  }

  private drawHeader(doc: PDFKit.PDFDocument, title: string) {
    doc.rect(0, 0, 600, 60).fill('#0F172A');
    doc.fillColor('#FFFFFF').fontSize(20).font('Helvetica-Bold').text('RÊVE', 30, 20, { continued: true });
    doc.fillColor('#3B82F6').text('WORKS');
    doc.fillColor('#94A3B8').fontSize(10).text('SISTEMA DE GESTÃO DE ATIVOS', 30, 42);
    doc.fillColor('#FFFFFF').fontSize(14).text(title, 0, 22, { align: 'right', width: 570 });
  }

  private drawBadge(doc: PDFKit.PDFDocument, text: string, x: number, y: number, bgColor: string, textColor: string) {
      const width = 80;
      const height = 15;
      doc.roundedRect(x, y, width, height, 4).fill(bgColor);
      doc.fillColor(textColor).fontSize(8).font('Helvetica-Bold');
      const textWidth = doc.widthOfString(text);
      const textX = x + (width - textWidth) / 2;
      doc.text(text, textX, y + 4);
  }
}