SET FOREIGN_KEY_CHECKS = 0;

-- 1. Insert Default Admins
-- Password for admin@kadhaiclub.com is Admin@123
-- Password for admin2@kadhaiclub.com is Admin@456
INSERT INTO `User` (`id`, `email`, `passwordHash`, `name`, `phone`, `role`, `location`, `bio`, `accountType`, `isBanned`, `createdAt`, `updatedAt`)
VALUES 
  ('cm0admin00000000000000001', 'admin@kadhaiclub.com', '$2b$10$oBt5hmaek02cYWDLr6O0Pu5K7j1uPzy8RSx.58K6r0xw4AJhiUATa', 'Kadhai Admin', '+91 0000000000', 'OTHER', 'Chennai', 'Platform administrator', 'DEV_ADMIN', 0, NOW(3), NOW(3)),
  ('cm0admin00000000000000002', 'admin2@kadhaiclub.com', '$2b$10$aAZ.um7BCH003ssxmGpVjOaMIy/gfPPr/WoyEaiiUv5ubmN3oWs8i', 'Kadhai Content Admin', '+91 0000000001', 'OTHER', 'Chennai', 'Kadhai Club content administrator', 'ADMIN', 0, NOW(3), NOW(3))
ON DUPLICATE KEY UPDATE 
  `passwordHash` = VALUES(`passwordHash`),
  `accountType` = VALUES(`accountType`);

-- 2. Insert Default Chat Rooms
INSERT INTO `ChatRoom` (`id`, `name`, `description`, `isActive`, `sortOrder`, `retentionDays`, `createdAt`, `updatedAt`)
VALUES 
  ('room_1', '#General', 'General chat', 1, 1, 30, NOW(3), NOW(3)),
  ('room_2', '#Find a cast', 'Find actors & cast', 1, 2, 30, NOW(3), NOW(3)),
  ('room_3', '#Find a writer', 'Find writers', 1, 3, 30, NOW(3), NOW(3)),
  ('room_4', '#this-weeks-prompt-discussion', 'Weekly prompt discussion', 1, 4, 14, NOW(3), NOW(3))
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- 3. Insert Site Settings
INSERT INTO `SiteSetting` (`id`, `key`, `value`)
VALUES 
  ('setting_1', 'chat_guidelines', '[\"Be respectful. No harassment, hate speech, or spam.\",\"Keep it real. Don''t impersonate someone else or misrepresent your work.\",\"This is a community space, not a dating app. Keep it about the craft.\",\"Report anything that crosses a line - we review every report.\",\"Break these and you lose access to chat.\"]'),
  ('setting_2', 'weekly_prompt', '{\"text\":\"The last bus home\",\"responsesLabel\":\"14 people have posted answers in chat (#this-weeks-prompt-discussion)\"}'),
  ('setting_3', 'community_stats', '[{\"value\":\"500+\",\"label\":\"CREATORS\"},{\"value\":\"12\",\"label\":\"CITIES\"},{\"value\":\"40\",\"label\":\"SCRIPTS\",\"note\":\"submitted this month\"}]')
ON DUPLICATE KEY UPDATE `value` = VALUES(`value`);

-- 4. Insert Default Site SEO
INSERT INTO `SiteSeo` (`id`, `siteName`, `defaultTitle`, `defaultDescription`, `defaultKeywords`, `updatedAt`)
VALUES 
  ('site', 'Kadhai Club', 'Kadhai Club — Tamil Nadu creators platform', 'Tamil Nadu''s platform for writers, actors, and filmmakers — casting, events, internships, and community.', 'Kadhai Club, Tamil cinema, casting calls, short films, Coimbatore', NOW(3))
ON DUPLICATE KEY UPDATE `siteName` = VALUES(`siteName`);

-- 5. Insert Default Hero Banners
INSERT INTO `HeroBanner` (`id`, `pageKey`, `title`, `subtitle`, `ctaLabel`, `ctaHref`, `isActive`, `mediaType`, `createdAt`, `updatedAt`)
VALUES 
  ('hero_1', 'home', 'KADHAI CLUB', 'Tamil Nadu''s home for writers, actors, and filmmakers.', NULL, NULL, 1, 'IMAGE', NOW(3), NOW(3)),
  ('hero_2', 'casting-calls', 'Your face could be on screen next. Ready to be the next big thing??', NULL, 'See Open Roles ↓', '#open-roles', 1, 'IMAGE', NOW(3), NOW(3)),
  ('hero_3', 'events', 'Wherever Tamil Nadu''s writers and actors are, Kadhai Club is already there.', NULL, NULL, NULL, 1, 'IMAGE', NOW(3), NOW(3)),
  ('hero_4', 'community', 'Wherever Tamil Nadu''s writers and actors are, Kadhai Club is already there.', NULL, NULL, NULL, 1, 'IMAGE', NOW(3), NOW(3)),
  ('hero_5', 'learn', 'Coming Soon', 'Workshops and craft lessons are on the way.', NULL, NULL, 1, 'IMAGE', NOW(3), NOW(3))
ON DUPLICATE KEY UPDATE `pageKey` = VALUES(`pageKey`);

SET FOREIGN_KEY_CHECKS = 1;
