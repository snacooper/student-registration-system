-- Student administrative registration: MySQL 8 and MariaDB (XAMPP), InnoDB
-- Run once on a new server/schema with the mysql client or MySQL Workbench (uses DELIMITER).
CREATE DATABASE student_registration CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE student_registration;

CREATE TABLE app_user (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  login_email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student','officer','admin') NOT NULL,
  UNIQUE KEY uq_user_role (user_id, role)
) ENGINE=InnoDB;

CREATE TABLE student (
  student_id INT AUTO_INCREMENT PRIMARY KEY,
  registration_number VARCHAR(20) NOT NULL UNIQUE,
  first_name VARCHAR(60) NOT NULL,
  last_name VARCHAR(60) NOT NULL,
  birth_date DATE NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20),
  address VARCHAR(255),
  user_id INT UNIQUE,
  -- constant column: a linked account must have the role 'student'
  user_role ENUM('student','officer','admin')
    GENERATED ALWAYS AS ('student') STORED,
  KEY ix_student_name (last_name, first_name),
  CONSTRAINT fk_student_user FOREIGN KEY (user_id, user_role)
    REFERENCES app_user (user_id, role)
) ENGINE=InnoDB;

CREATE TABLE program (
  program_id INT AUTO_INCREMENT PRIMARY KEY,
  program_code VARCHAR(10) NOT NULL UNIQUE,
  program_name VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE study_level (
  level_id INT AUTO_INCREMENT PRIMARY KEY,
  level_code VARCHAR(5) NOT NULL UNIQUE,
  level_name VARCHAR(50) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE academic_year (
  year_id INT AUTO_INCREMENT PRIMARY KEY,
  year_label VARCHAR(9) NOT NULL UNIQUE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  CONSTRAINT chk_year_dates CHECK (end_date > start_date)
) ENGINE=InnoDB;

CREATE TABLE study_group (
  group_id INT AUTO_INCREMENT PRIMARY KEY,
  group_name VARCHAR(30) NOT NULL,
  capacity INT NOT NULL,
  assigned_count INT NOT NULL DEFAULT 0,  -- maintained by triggers only
  program_id INT NOT NULL,
  level_id INT NOT NULL,
  year_id INT NOT NULL,
  CONSTRAINT chk_capacity CHECK (capacity > 0),
  CONSTRAINT chk_occupancy CHECK (assigned_count BETWEEN 0 AND capacity),
  UNIQUE KEY uq_group_name (group_name, program_id, level_id, year_id),
  UNIQUE KEY uq_group_context (group_id, program_id, level_id, year_id),
  FOREIGN KEY (program_id) REFERENCES program (program_id),
  FOREIGN KEY (level_id) REFERENCES study_level (level_id),
  FOREIGN KEY (year_id) REFERENCES academic_year (year_id)
) ENGINE=InnoDB;

CREATE TABLE registration (
  registration_id INT AUTO_INCREMENT PRIMARY KEY,
  registration_date DATE NOT NULL,
  status ENUM('pending','validated','rejected','cancelled') NOT NULL DEFAULT 'pending',
  student_id INT NOT NULL,
  program_id INT NOT NULL,
  level_id INT NOT NULL,
  year_id INT NOT NULL,
  group_id INT,
  verified_by INT,
  active_flag TINYINT GENERATED ALWAYS AS
    (IF(status IN ('pending','validated'), 1, NULL)) STORED,
  UNIQUE KEY uq_active_registration (student_id, year_id, program_id, active_flag),
  KEY ix_reg_search (year_id, program_id, level_id, status),
  CONSTRAINT chk_reg_verifier CHECK (
       (status = 'pending' AND verified_by IS NULL)
    OR (status IN ('validated','rejected') AND verified_by IS NOT NULL)
    OR  status = 'cancelled'),
  CONSTRAINT chk_reg_group CHECK (group_id IS NULL OR status = 'validated'),
  FOREIGN KEY (student_id) REFERENCES student (student_id),
  FOREIGN KEY (program_id) REFERENCES program (program_id),
  FOREIGN KEY (level_id) REFERENCES study_level (level_id),
  FOREIGN KEY (year_id) REFERENCES academic_year (year_id),
  FOREIGN KEY (verified_by) REFERENCES app_user (user_id),
  CONSTRAINT fk_reg_group FOREIGN KEY (group_id, program_id, level_id, year_id)
    REFERENCES study_group (group_id, program_id, level_id, year_id)
) ENGINE=InnoDB;

DELIMITER //

CREATE TRIGGER trg_registration_bi BEFORE INSERT ON registration FOR EACH ROW
BEGIN
  IF NEW.status <> 'pending' OR NEW.group_id IS NOT NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'A new registration must be pending and without group';
  END IF;
END//

CREATE TRIGGER trg_registration_bu BEFORE UPDATE ON registration FOR EACH ROW
BEGIN
  DECLARE v_role VARCHAR(10);

  IF NEW.status <> OLD.status AND NOT (
       (OLD.status = 'pending' AND NEW.status IN ('validated','rejected','cancelled'))
    OR (OLD.status = 'validated' AND NEW.status = 'cancelled')) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Status change not allowed';
  END IF;

  IF OLD.status <> 'pending' AND (NEW.student_id <> OLD.student_id
       OR NEW.program_id <> OLD.program_id OR NEW.level_id <> OLD.level_id
       OR NEW.year_id <> OLD.year_id
       OR NOT (NEW.verified_by <=> OLD.verified_by)) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'A decided registration is locked';
  END IF;

  IF OLD.status = 'pending' AND NEW.status = 'cancelled'
       AND NEW.verified_by IS NOT NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cancellation is not a verification';
  END IF;

  IF NEW.verified_by IS NOT NULL AND NOT (NEW.verified_by <=> OLD.verified_by) THEN
    SELECT role INTO v_role FROM app_user
      WHERE user_id = NEW.verified_by LOCK IN SHARE MODE;
    IF v_role IS NULL OR v_role <> 'officer' THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Verifier must be a registration officer';
    END IF;
  END IF;

  -- The UPDATE locks the group row; chk_occupancy refuses an overfull group
  IF NOT (NEW.group_id <=> OLD.group_id) THEN
    IF OLD.group_id IS NOT NULL THEN
      UPDATE study_group SET assigned_count = assigned_count - 1
        WHERE group_id = OLD.group_id;
    END IF;
    IF NEW.group_id IS NOT NULL THEN
      UPDATE study_group SET assigned_count = assigned_count + 1
        WHERE group_id = NEW.group_id;
    END IF;
  END IF;
END//

CREATE TRIGGER trg_registration_bd BEFORE DELETE ON registration FOR EACH ROW
BEGIN
  IF OLD.group_id IS NOT NULL THEN
    UPDATE study_group SET assigned_count = assigned_count - 1
      WHERE group_id = OLD.group_id;
  END IF;
END//

DELIMITER ;
