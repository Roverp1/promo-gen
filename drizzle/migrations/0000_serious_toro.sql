CREATE TABLE "activations" (
	"id" serial PRIMARY KEY NOT NULL,
	"promocode_id" integer,
	"email" varchar(255) NOT NULL,
	"activated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "activations_promocode_id_email_unique" UNIQUE("promocode_id","email")
);
--> statement-breakpoint
CREATE TABLE "promocodes" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" varchar(50) NOT NULL,
	"discount" integer NOT NULL,
	"max_activations" integer,
	"current_activations" integer DEFAULT 0 NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "promocodes_code_unique" UNIQUE("code")
);
--> statement-breakpoint
ALTER TABLE "activations" ADD CONSTRAINT "activations_promocode_id_promocodes_id_fk" FOREIGN KEY ("promocode_id") REFERENCES "public"."promocodes"("id") ON DELETE no action ON UPDATE no action;