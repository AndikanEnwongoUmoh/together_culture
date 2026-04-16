-- ============================================
-- Together Culture — MySQL Database Schema
-- ============================================

CREATE DATABASE IF NOT EXISTS together_culture
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE together_culture;

-- Drop tables in dependency order
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS benefits;
DROP TABLE IF EXISTS content_modules;
DROP TABLE IF EXISTS users;

-- users
CREATE TABLE users (
  id         INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email      VARCHAR(255) NOT NULL UNIQUE,
  username   VARCHAR(100) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  gender     VARCHAR(30)  NOT NULL DEFAULT '',
  interests  VARCHAR(500) NOT NULL DEFAULT '',
  role       VARCHAR(50)  NOT NULL DEFAULT 'visitor',
  status     VARCHAR(20)  NOT NULL DEFAULT 'pending',
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- content_modules
CREATE TABLE content_modules (
  id          INT           NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(255)  NOT NULL,
  description VARCHAR(1000) NOT NULL DEFAULT '',
  category    VARCHAR(100)  NOT NULL DEFAULT 'General',
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- bookings
CREATE TABLE bookings (
  id        INT      NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id   INT      NOT NULL,
  module_id INT      NOT NULL,
  booked_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_booking (user_id, module_id),
  CONSTRAINT fk_booking_user   FOREIGN KEY (user_id)   REFERENCES users(id)           ON DELETE CASCADE,
  CONSTRAINT fk_booking_module FOREIGN KEY (module_id) REFERENCES content_modules(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- benefits
CREATE TABLE benefits (
  id          INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id     INT          NOT NULL,
  description VARCHAR(500) NOT NULL,
  used        TINYINT(1)   NOT NULL DEFAULT 0,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_benefit_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed: Default admin (password: secret — CHANGE immediately)
INSERT INTO users (email, username, password, gender, role, status) VALUES
(
  'admin@togetherculture.org',
  'admin',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'Male',
  'administrator',
  'approved'
);

-- Seed: Sample content modules
INSERT INTO content_modules (title, description, category) VALUES
('Photography Workshop',    'Learn the basics of photography and visual storytelling.', 'Creating'),
('Community Choir',         'Join our weekly community singing sessions.',              'Experiencing'),
('Creative Writing Circle', 'Share and develop your writing with fellow members.',     'Sharing'),
('Co-Working Tuesday',      'Open desk space every Tuesday morning.',                  'Working'),
('Volunteer Garden Project', 'Help maintain our community green space.',               'Caring');
