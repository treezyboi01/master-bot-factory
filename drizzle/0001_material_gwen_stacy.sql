CREATE TABLE `purchaseRequests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`packageId` int NOT NULL,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`resolvedAt` timestamp,
	CONSTRAINT `purchaseRequests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tokenPackages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(64) NOT NULL,
	`name` varchar(120) NOT NULL,
	`tokenAmount` int NOT NULL,
	`priceCents` int NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'USD',
	`active` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `tokenPackages_id` PRIMARY KEY(`id`),
	CONSTRAINT `tokenPackages_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `tokenTransactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('grant','purchase','spend','refund','admin_adjustment') NOT NULL,
	`amount` int NOT NULL,
	`note` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `tokenTransactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(32);--> statement-breakpoint
ALTER TABLE `users` ADD `plan` enum('free','premium') DEFAULT 'free' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `tokenBalance` int DEFAULT 100 NOT NULL;--> statement-breakpoint
INSERT INTO `tokenPackages` (`slug`, `name`, `tokenAmount`, `priceCents`, `currency`, `active`) VALUES
  ('starter', 'Starter tokens', 100, 500, 'USD', true),
  ('builder', 'Builder tokens', 500, 1500, 'USD', true),
  ('studio', 'Studio tokens', 2000, 4000, 'USD', true);
