CREATE TABLE `assessments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` varchar(64) NOT NULL,
	`riskLevel` enum('low','moderate','high') NOT NULL,
	`recommendation` text NOT NULL,
	`shouldTest` int NOT NULL,
	`responses` text NOT NULL,
	`ownerNotified` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `assessments_id` PRIMARY KEY(`id`),
	CONSTRAINT `assessments_sessionId_unique` UNIQUE(`sessionId`)
);
