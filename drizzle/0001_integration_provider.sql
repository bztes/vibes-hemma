ALTER TABLE `integration` RENAME COLUMN `type` TO `provider`;
--> statement-breakpoint
UPDATE `integration` SET `provider` = 'vibes-materia' WHERE `provider` = 'espmatter-hub';
