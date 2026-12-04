-- 智慧校园服务平台 数据库初始化脚本
CREATE DATABASE IF NOT EXISTS campus_hub DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campus_hub;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(32) NOT NULL UNIQUE COMMENT '登录账号',
  password_hash VARCHAR(255) NOT NULL COMMENT 'bcrypt 哈希',
  nickname VARCHAR(32) DEFAULT '',
  phone VARCHAR(20) DEFAULT '',
  role ENUM('student','admin') NOT NULL DEFAULT 'student',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '1启用 0禁用',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS lost_found (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  type ENUM('lost','found') NOT NULL COMMENT 'lost失物 found招领',
  title VARCHAR(100) NOT NULL,
  category VARCHAR(32) DEFAULT '其他',
  description TEXT,
  location VARCHAR(100) DEFAULT '',
  image_url VARCHAR(255) DEFAULT '',
  contact VARCHAR(50) DEFAULT '',
  status ENUM('open','claimed','closed') NOT NULL DEFAULT 'open',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_type_status (type, status),
  INDEX idx_user (user_id),
  CONSTRAINT fk_lf_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS activities (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  cover_url VARCHAR(255) DEFAULT '',
  description TEXT,
  location VARCHAR(100) DEFAULT '',
  start_time DATETIME NOT NULL,
  capacity INT NOT NULL DEFAULT 0 COMMENT '0不限',
  status ENUM('open','closed') NOT NULL DEFAULT 'open',
  creator_id INT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_act_user FOREIGN KEY (creator_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS signups (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  activity_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_activity_user (activity_id, user_id),
  CONSTRAINT fk_signup_act FOREIGN KEY (activity_id) REFERENCES activities(id),
  CONSTRAINT fk_signup_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS schedules (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  course_name VARCHAR(100) NOT NULL,
  teacher VARCHAR(50) DEFAULT '',
  location VARCHAR(50) DEFAULT '',
  weekday TINYINT NOT NULL COMMENT '1-7',
  start_period TINYINT NOT NULL,
  end_period TINYINT NOT NULL,
  week_start TINYINT DEFAULT 1,
  week_end TINYINT DEFAULT 18,
  semester VARCHAR(32) DEFAULT '2026-2027-1',
  CONSTRAINT fk_sched_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS notifications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  title VARCHAR(100) NOT NULL,
  content TEXT,
  is_read TINYINT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notice_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 演示账号：admin / 123456（学生账号 student / 123456）
INSERT INTO users (username, password_hash, nickname, phone, role)
SELECT 'admin', '$2a$10$NdpBeweVnhQBhRGg3jbYf.qxEENIuPaS0F99RMQMXl7UYQ2Pd74/e', '管理员', '13800000000', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username='admin');
INSERT INTO users (username, password_hash, nickname, phone, role)
SELECT 'student', '$2a$10$NdpBeweVnhQBhRGg3jbYf.qxEENIuPaS0F99RMQMXl7UYQ2Pd74/e', '同学', '13900000000', 'student'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username='student');
