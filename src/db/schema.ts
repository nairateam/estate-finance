import { relations } from 'drizzle-orm';
import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  pgEnum,
} from 'drizzle-orm/pg-core';

export const transactionTypeEnum = pgEnum('transaction_type', ['inflow', 'outflow']);
export const paymentTypeEnum = pgEnum('payment_type', ['maintenance', 'donation']);
export const sourceEnum = pgEnum('source_type', ['payment', 'expense']);

export const flats = pgTable('flats', {
  id: uuid('id').primaryKey().defaultRandom(),
  flatNumber: text('flat_number').notNull().unique(),
  phone: text('phone').notNull().unique(),
  tenantName: text('tenant_name'),
  balance: integer('balance').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

export const donations = pgTable('donations', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  amountPerFlat: integer('amount_per_flat').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const payments = pgTable('payments', {
  id: uuid('id').primaryKey().defaultRandom(),
  flatId: uuid('flat_id').notNull().references(() => flats.id),
  amount: integer('amount').notNull(),
  type: paymentTypeEnum('type').notNull(),
  donationId: uuid('donation_id').references(() => donations.id),
  description: text('description'),
  date: timestamp('date').defaultNow(),
});

export const expenses = pgTable('expenses', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  amount: integer('amount').notNull(),
  category: text('category'),
  receiptUrl: text('receipt_url'),
  date: timestamp('date').defaultNow(),
});

export const ledger = pgTable('ledger', {
  id: uuid('id').primaryKey().defaultRandom(),
  type: transactionTypeEnum('type').notNull(),
  amount: integer('amount').notNull(),
  description: text('description').notNull(),
  referenceId: uuid('reference_id').notNull(),
  source: sourceEnum('source').notNull(),
  date: timestamp('date').defaultNow(),
});

export const flatsRelations = relations(flats, ({ many }) => ({
  payments: many(payments),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  flat: one(flats, {
    fields: [payments.flatId],
    references: [flats.id],
  }),
  donation: one(donations, {
    fields: [payments.donationId],
    references: [donations.id],
  }),
}));

export const donationsRelations = relations(donations, ({ many }) => ({
  payments: many(payments),
}));