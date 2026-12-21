CREATE TABLE `lesson_counts` (
	`day` text NOT NULL,
	`page` text NOT NULL,
	`kind` text NOT NULL,
	`clarity` text NOT NULL,
	`obstacle` text NOT NULL,
	`total` integer NOT NULL,
	PRIMARY KEY(`day`, `page`, `kind`, `clarity`, `obstacle`)
);
