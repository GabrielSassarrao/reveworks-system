import { Injectable } from '@nestjs/common';
import { db } from '../../database/db';
import { parts, workOrderParts } from '../../database/schema/schema';
import { eq } from 'drizzle-orm';

@Injectable()
export class PartsService {
  async findAll() {
    return await db.select().from(parts);
  }

  async create(data: any) {
    const [result] = await db.insert(parts).values({
      name: data.name,
      sku: data.sku.toUpperCase(),
      quantity: Number(data.quantity),
      minQuantity: Number(data.minQuantity),
    });

    const [created] = await db.select().from(parts).where(eq(parts.id, result.insertId));
    return created;
  }

  async update(id: string, data: any) {
    await db.update(parts)
      .set({
        name: data.name,
        quantity: Number(data.quantity),
        minQuantity: Number(data.minQuantity)
      })
      .where(eq(parts.id, Number(id)));

    const [updated] = await db.select().from(parts).where(eq(parts.id, Number(id)));
    return updated;
  }

  async remove(id: string) {
    const idNum = Number(id);

    // Verifica se a peça foi usada em alguma OS
    const used = await db.select().from(workOrderParts).where(eq(workOrderParts.partId, idNum));
    
    if (used.length > 0) {
      throw new Error("CANNOT_DELETE_USED_PART");
    }

    await db.delete(parts).where(eq(parts.id, idNum));
    return { message: 'Peça deletada' };
  }
}