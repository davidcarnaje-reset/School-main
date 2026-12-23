import pool from '../../config/db.js';
import { logAuditTrail } from '../../utils/auditLogger.js';

let hrSchemaReady = false;

const ensureHrModulesSchema = async () => {
  if (hrSchemaReady) return;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hr_benefits (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      title VARCHAR(255) NOT NULL,
      coverage VARCHAR(255) NOT NULL,
      provider VARCHAR(150) DEFAULT NULL,
      status ENUM('Active', 'Inactive', 'Pending Review') DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hr_disciplinary (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      case_code VARCHAR(30) NOT NULL,
      employee_name VARCHAR(150) NOT NULL,
      incident TEXT NOT NULL,
      action_taken VARCHAR(255) NOT NULL,
      incident_date DATE NOT NULL,
      status ENUM('Open', 'Under Review', 'Resolved') DEFAULT 'Open',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hr_training (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      title VARCHAR(255) NOT NULL,
      training_date DATE NOT NULL,
      participants VARCHAR(200) NOT NULL,
      facilitator VARCHAR(150) DEFAULT NULL,
      status ENUM('Scheduled', 'Active', 'Completed') DEFAULT 'Scheduled',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  hrSchemaReady = true;
};

// 1. BENEFITS & HMO
export const getHrBenefits = async (req, res) => {
  try {
    await ensureHrModulesSchema();
    const schoolId = req.school_id || 1;
    const [benefits] = await pool.query("SELECT * FROM hr_benefits WHERE school_id = ? ORDER BY created_at DESC", [schoolId]);
    return res.json({ success: true, benefits });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const createHrBenefit = async (req, res) => {
  try {
    await ensureHrModulesSchema();
    const schoolId = req.school_id || 1;
    const { title, coverage, provider, status } = req.body;
    if (!title || !coverage) return res.status(400).json({ success: false, message: 'Title and coverage are required.' });
    await pool.query(
      "INSERT INTO hr_benefits (school_id, title, coverage, provider, status) VALUES (?, ?, ?, ?, ?)",
      [schoolId, title, coverage, provider || null, status || 'Active']
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const updateHrBenefit = async (req, res) => {
  try {
    await ensureHrModulesSchema();
    const schoolId = req.school_id || 1;
    await pool.query("UPDATE hr_benefits SET status = ? WHERE id = ? AND school_id = ?", [req.body.status, req.params.id, schoolId]);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteHrBenefit = async (req, res) => {
  try {
    await ensureHrModulesSchema();
    const schoolId = req.school_id || 1;
    await pool.query("DELETE FROM hr_benefits WHERE id = ? AND school_id = ?", [req.params.id, schoolId]);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 2. DISCIPLINARY CASES
export const getHrDisciplinary = async (req, res) => {
  try {
    await ensureHrModulesSchema();
    const schoolId = req.school_id || 1;
    const [infractions] = await pool.query("SELECT * FROM hr_disciplinary WHERE school_id = ? ORDER BY FIELD(status, 'Open', 'Under Review', 'Resolved'), incident_date DESC", [schoolId]);
    return res.json({ success: true, infractions });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const createHrDisciplinary = async (req, res) => {
  try {
    await ensureHrModulesSchema();
    const schoolId = req.school_id || 1;
    const { employee_name, incident, action_taken, incident_date, status } = req.body;
    if (!employee_name || !incident || !action_taken) {
      return res.status(400).json({ success: false, message: 'Employee name, incident, and action taken are required.' });
    }
    const code = `DC-${Math.floor(100 + Math.random() * 900)}`;
    await pool.query(
      "INSERT INTO hr_disciplinary (school_id, case_code, employee_name, incident, action_taken, incident_date, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [schoolId, code, employee_name, incident, action_taken, incident_date || new Date().toISOString().split('T')[0], status || 'Open']
    );
    await logAuditTrail(req.user?.id || 1, 'hr', 'HR_DISCIPLINARY_LOG', `Logged disciplinary case ${code} for ${employee_name}`, req);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const updateHrDisciplinary = async (req, res) => {
  try {
    await ensureHrModulesSchema();
    const schoolId = req.school_id || 1;
    await pool.query("UPDATE hr_disciplinary SET status = ? WHERE id = ? AND school_id = ?", [req.body.status, req.params.id, schoolId]);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 3. TRAINING & SEMINARS
export const getHrTraining = async (req, res) => {
  try {
    await ensureHrModulesSchema();
    const schoolId = req.school_id || 1;
    const [courses] = await pool.query("SELECT * FROM hr_training WHERE school_id = ? ORDER BY training_date DESC", [schoolId]);
    return res.json({ success: true, courses });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const createHrTraining = async (req, res) => {
  try {
    await ensureHrModulesSchema();
    const schoolId = req.school_id || 1;
    const { title, training_date, participants, facilitator, status } = req.body;
    if (!title || !training_date) return res.status(400).json({ success: false, message: 'Title and training date are required.' });
    await pool.query(
      "INSERT INTO hr_training (school_id, title, training_date, participants, facilitator, status) VALUES (?, ?, ?, ?, ?, ?)",
      [schoolId, title, training_date, participants || 'All Faculty & Staff', facilitator || null, status || 'Scheduled']
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const updateHrTraining = async (req, res) => {
  try {
    await ensureHrModulesSchema();
    const schoolId = req.school_id || 1;
    await pool.query("UPDATE hr_training SET status = ? WHERE id = ? AND school_id = ?", [req.body.status, req.params.id, schoolId]);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteHrTraining = async (req, res) => {
  try {
    await ensureHrModulesSchema();
    const schoolId = req.school_id || 1;
    await pool.query("DELETE FROM hr_training WHERE id = ? AND school_id = ?", [req.params.id, schoolId]);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
