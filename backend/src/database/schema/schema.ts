import { mysqlTable, serial, varchar, text, timestamp, boolean, int, decimal, json } from 'drizzle-orm/mysql-core';

export const users = mysqlTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).default('operator'),
  phone: varchar('phone', { length: 20 }),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const machines = mysqlTable('machines', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  type: varchar('type', { length: 100 }),
  // --- AQUI ESTAVA FALTANDO A TAG ---
  tag: varchar('tag', { length: 50 }), 
  location: varchar('location', { length: 255 }),
  status: varchar('status', { length: 50 }).default('operational'),
  image: text('image'),
  lastMaintenance: timestamp('last_maintenance'),
});

export const parts = mysqlTable('parts', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  sku: varchar('sku', { length: 50 }).unique(),
  quantity: int('quantity').default(0),
  minQuantity: int('min_quantity').default(5),
  cost: decimal('cost', { precision: 10, scale: 2 }),
  location: varchar('location', { length: 100 }),
});

export const workOrders = mysqlTable('work_orders', {
  id: serial('id').primaryKey(),
  orderNumber: varchar('order_number', { length: 50 }).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  status: varchar('status', { length: 50 }).default('requested'),
  priority: varchar('priority', { length: 20 }).default('medium'),
  type: varchar('type', { length: 50 }).default('corrective'),
  assetId: int('asset_id'),
  technicianId: int('technician_id'),
  openedAt: timestamp('opened_at').defaultNow(), 
  acknowledgedAt: timestamp('acknowledged_at'),
  startedAt: timestamp('started_at'),
  completedAt: timestamp('completed_at'),
  repairTimeMinutes: int('repair_time_minutes').default(0),
  waitingTimeMinutes: int('waiting_time_minutes').default(0),
});

export const workOrderParts = mysqlTable('work_order_parts', {
  id: serial('id').primaryKey(),
  workOrderId: int('work_order_id').notNull(),
  partId: int('part_id').notNull(),
  quantityUsed: int('quantity_used').notNull(),
});

export const maintenancePlans = mysqlTable('maintenance_plans', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  assetId: int('asset_id').notNull(),
  frequency: varchar('frequency', { length: 50 }).notNull(), 
  technicianId: int('technician_id'),
  checklist: json('checklist'),
  nextRun: timestamp('next_run'),
  isActive: boolean('is_active').default(true),
});