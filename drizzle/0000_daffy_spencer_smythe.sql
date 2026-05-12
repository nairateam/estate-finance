CREATE TYPE "public"."payment_type" AS ENUM('maintenance', 'donation');--> statement-breakpoint
CREATE TYPE "public"."source_type" AS ENUM('payment', 'expense');--> statement-breakpoint
CREATE TYPE "public"."transaction_type" AS ENUM('inflow', 'outflow');--> statement-breakpoint
CREATE TABLE "donations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"amount_per_flat" integer NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "expenses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"amount" integer NOT NULL,
	"category" text,
	"receipt_url" text,
	"date" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "flats" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"flat_number" text NOT NULL,
	"phone" text NOT NULL,
	"tenant_name" text,
	"balance" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "flats_flat_number_unique" UNIQUE("flat_number"),
	CONSTRAINT "flats_phone_unique" UNIQUE("phone")
);
--> statement-breakpoint
CREATE TABLE "ledger" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" "transaction_type" NOT NULL,
	"amount" integer NOT NULL,
	"description" text NOT NULL,
	"reference_id" uuid NOT NULL,
	"source" "source_type" NOT NULL,
	"date" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"flat_id" uuid NOT NULL,
	"amount" integer NOT NULL,
	"type" "payment_type" NOT NULL,
	"donation_id" uuid,
	"description" text,
	"date" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_flat_id_flats_id_fk" FOREIGN KEY ("flat_id") REFERENCES "public"."flats"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_donation_id_donations_id_fk" FOREIGN KEY ("donation_id") REFERENCES "public"."donations"("id") ON DELETE no action ON UPDATE no action;