CREATE TYPE "public"."trust_level" AS ENUM('new', 'normal', 'trusted');--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "trust_level" "trust_level" DEFAULT 'new' NOT NULL;