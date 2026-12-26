-- For an EXISTING database only. MySQL Workbench or XAMPP. Safe to run again.
USE student_registration;

DROP TRIGGER IF EXISTS trg_registration_bu;

DELIMITER //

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

DELIMITER ;

-- Repair group seat counts (Workbench safe mode is switched off only for this)
SET @old_safe = @@SQL_SAFE_UPDATES;
SET SQL_SAFE_UPDATES = 0;
UPDATE study_group g SET assigned_count =
  (SELECT COUNT(*) FROM registration r WHERE r.group_id = g.group_id);
SET SQL_SAFE_UPDATES = @old_safe;
