import pool from '../../config/db.js';
import { logAuditTrail } from '../../utils/auditLogger.js';
import { ensureItSchema } from '../it/itController.js';

let custodianSchemaReady = false;

export const ensureCustodianSchema = async () => {
  if (custodianSchemaReady) return;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS custodian_inventory (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      asset_code VARCHAR(30) NOT NULL,
      name VARCHAR(255) NOT NULL,
      quantity INT NOT NULL DEFAULT 1,
      location VARCHAR(150) NOT NULL,
      status ENUM('Operational', 'Requires Repair', 'Under Maintenance', 'Disposed') DEFAULT 'Operational',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS custodian_borrowing (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      borrow_code VARCHAR(30) NOT NULL,
      asset_name VARCHAR(255) NOT NULL,
      staff_name VARCHAR(150) NOT NULL,
      borrowed_date DATE NOT NULL,
      expected_return DATE DEFAULT NULL,
      returned_date DATE DEFAULT NULL,
      status ENUM('Active', 'Returned', 'Overdue') DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS custodian_reservations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      facility VARCHAR(200) NOT NULL,
      staff_name VARCHAR(150) NOT NULL,
      reservation_date DATE NOT NULL,
      time_slot VARCHAR(100) NOT NULL,
      status ENUM('Pending', 'Approved', 'Cancelled') DEFAULT 'Approved',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS custodian_maintenance (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      request_code VARCHAR(30) NOT NULL,
      item_name VARCHAR(255) NOT NULL,
      item_type VARCHAR(80) DEFAULT 'Furniture',
      issue TEXT NOT NULL,
      reported_by VARCHAR(150) NOT NULL,
      status ENUM('Pending review', 'In Progress', 'Forwarded to IT Support', 'Resolved') DEFAULT 'Pending review',
      forwarded_to_it TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS custodian_preventive (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      task VARCHAR(255) NOT NULL,
      scheduled_date DATE NOT NULL,
      frequency VARCHAR(80) NOT NULL,
      status ENUM('Scheduled', 'Completed') DEFAULT 'Scheduled',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS custodian_inspections (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      room_name VARCHAR(200) NOT NULL,
      inspector VARCHAR(150) NOT NULL,
      audit_date DATE NOT NULL,
      status VARCHAR(150) DEFAULT 'Pass (All clean & secure)',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS custodian_lost_found (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      item_code VARCHAR(30) NOT NULL,
      item_name VARCHAR(255) NOT NULL,
      location VARCHAR(150) NOT NULL,
      found_date DATE NOT NULL,
      status ENUM('Unclaimed', 'Claimed') DEFAULT 'Unclaimed',
      claimed_by VARCHAR(150) DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS custodian_supplies (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      supply_code VARCHAR(30) NOT NULL,
      name VARCHAR(255) NOT NULL,
      stock INT NOT NULL DEFAULT 0,
      unit VARCHAR(50) DEFAULT 'Units',
      threshold INT NOT NULL DEFAULT 10,
      request_sent TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS custodian_disposal (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      item_name VARCHAR(255) NOT NULL,
      reason VARCHAR(255) NOT NULL,
      disposal_date DATE NOT NULL,
      action_type VARCHAR(120) DEFAULT 'E-waste disposal',
      status ENUM('Pending', 'Disposed') DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS custodian_reports (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      report_code VARCHAR(30) NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      report_date DATE NOT NULL,
      dispatched TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS custodian_dispatches (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      dispatch_type VARCHAR(100) NOT NULL,
      item_summary VARCHAR(255) NOT NULL,
      target_department VARCHAR(120) NOT NULL,
      status VARCHAR(80) DEFAULT 'Dispatched',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  custodianSchemaReady = true;
};

const sendRoleNotification = async (schoolId, senderId, targetRole, type, title, message) => {
  try {
    const [maxIdRows] = await pool.query("SELECT COALESCE(MAX(id), 0) AS maxId FROM notifications");
    const nextId = (maxIdRows[0]?.maxId || 0) + 1;
    await pool.query(
      "INSERT INTO notifications (id, sender_id, sender_role, type, title, message, school_id) VALUES (?, ?, 'custodian', ?, ?, ?, ?)",
      [nextId, senderId || 1, type, title, message, schoolId]
    );
    const [maxRecipRows] = await pool.query("SELECT COALESCE(MAX(id), 0) AS maxRecipId FROM notification_recipients");
    const nextRecipId = (maxRecipRows[0]?.maxRecipId || 0) + 1;
    await pool.query(
      "INSERT INTO notification_recipients (id, notification_id, recipient_id, recipient_role, is_read) VALUES (?, ?, 'all', ?, 0)",
      [nextRecipId, nextId, targetRole]
    );
  } catch (_) {}
};

// 1. DASHBOARD
export const getCustodianDashboard = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;

    const [[inv]] = await pool.query("SELECT COALESCE(SUM(quantity), 0) as total_units, COUNT(*) as total_rows FROM custodian_inventory WHERE school_id = ?", [schoolId]);
    const [[repairs]] = await pool.query("SELECT COUNT(*) as total, SUM(CASE WHEN forwarded_to_it = 1 THEN 1 ELSE 0 END) as forwarded_it FROM custodian_maintenance WHERE school_id = ? AND status != 'Resolved'", [schoolId]);
    const [[resv]] = await pool.query("SELECT COUNT(*) as total FROM custodian_reservations WHERE school_id = ? AND status = 'Approved'", [schoolId]);
    const [[disp]] = await pool.query("SELECT COUNT(*) as total FROM custodian_disposal WHERE school_id = ? AND status = 'Pending'", [schoolId]);
    const [dispatches] = await pool.query("SELECT * FROM custodian_dispatches WHERE school_id = ? ORDER BY created_at DESC LIMIT 10", [schoolId]);

    return res.json({
      success: true,
      data: {
        stats: {
          totalAssets: Number(inv?.total_units || 0),
          assetLines: Number(inv?.total_rows || 0),
          openRepairs: Number(repairs?.total || 0),
          forwardedToIt: Number(repairs?.forwarded_it || 0),
          reservations: Number(resv?.total || 0),
          disposalQueue: Number(disp?.total || 0)
        },
        dispatches
      }
    });
  } catch (err) {
    console.error('getCustodianDashboard error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 2. INVENTORY
export const getCustodianInventory = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const [items] = await pool.query("SELECT * FROM custodian_inventory WHERE school_id = ? ORDER BY created_at DESC", [schoolId]);
    return res.json({ success: true, items });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const createCustodianInventory = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const { asset_code, name, quantity, location, status } = req.body;
    if (!name || !location) return res.status(400).json({ success: false, message: 'Asset name and location are required.' });
    const code = asset_code?.trim() || `AST-${Math.floor(100 + Math.random() * 900)}`;
    await pool.query(
      "INSERT INTO custodian_inventory (school_id, asset_code, name, quantity, location, status) VALUES (?, ?, ?, ?, ?, ?)",
      [schoolId, code, name, parseInt(quantity || 1, 10), location, status || 'Operational']
    );
    await logAuditTrail(req.user?.id || 1, 'custodian', 'CUSTODIAN_ASSET_ADD', `Registered property asset ${code}: ${name}`, req);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const updateCustodianInventory = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const { status, quantity } = req.body;
    await pool.query(
      "UPDATE custodian_inventory SET status = COALESCE(?, status), quantity = COALESCE(?, quantity) WHERE id = ? AND school_id = ?",
      [status || null, quantity !== undefined ? parseInt(quantity, 10) : null, req.params.id, schoolId]
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteCustodianInventory = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    await pool.query("DELETE FROM custodian_inventory WHERE id = ? AND school_id = ?", [req.params.id, schoolId]);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 3. BORROWING
export const getCustodianBorrowing = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const [borrowed] = await pool.query("SELECT * FROM custodian_borrowing WHERE school_id = ? ORDER BY FIELD(status, 'Active', 'Overdue', 'Returned'), created_at DESC", [schoolId]);
    return res.json({ success: true, borrowed });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const createCustodianBorrowing = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const { asset_name, staff_name, borrowed_date, expected_return } = req.body;
    if (!asset_name || !staff_name) return res.status(400).json({ success: false, message: 'Asset and borrower are required.' });
    const code = `CB-${Math.floor(100 + Math.random() * 900)}`;
    const bDate = borrowed_date || new Date().toISOString().split('T')[0];
    await pool.query(
      "INSERT INTO custodian_borrowing (school_id, borrow_code, asset_name, staff_name, borrowed_date, expected_return, status) VALUES (?, ?, ?, ?, ?, ?, 'Active')",
      [schoolId, code, asset_name, staff_name, bDate, expected_return || null]
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const updateCustodianBorrowing = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const { status } = req.body;
    const retDate = status === 'Returned' ? new Date().toISOString().split('T')[0] : null;
    await pool.query(
      "UPDATE custodian_borrowing SET status = ?, returned_date = COALESCE(?, returned_date) WHERE id = ? AND school_id = ?",
      [status || 'Returned', retDate, req.params.id, schoolId]
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 4. RESERVATIONS
export const getCustodianReservations = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const [bookings] = await pool.query("SELECT * FROM custodian_reservations WHERE school_id = ? ORDER BY reservation_date DESC, created_at DESC", [schoolId]);
    return res.json({ success: true, bookings });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const createCustodianReservation = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const { facility, staff_name, reservation_date, time_slot, status } = req.body;
    if (!facility || !staff_name || !reservation_date) return res.status(400).json({ success: false, message: 'Facility, staff, and date are required.' });
    await pool.query(
      "INSERT INTO custodian_reservations (school_id, facility, staff_name, reservation_date, time_slot, status) VALUES (?, ?, ?, ?, ?, ?)",
      [schoolId, facility, staff_name, reservation_date, time_slot || '08:00 AM - 12:00 PM', status || 'Approved']
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const updateCustodianReservation = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    await pool.query("UPDATE custodian_reservations SET status = ? WHERE id = ? AND school_id = ?", [req.body.status, req.params.id, schoolId]);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 5. MAINTENANCE & FORWARD TO IT
export const getCustodianMaintenance = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const [requests] = await pool.query("SELECT * FROM custodian_maintenance WHERE school_id = ? ORDER BY FIELD(status, 'Pending review', 'In Progress', 'Forwarded to IT Support', 'Resolved'), created_at DESC", [schoolId]);
    return res.json({ success: true, requests });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const createCustodianMaintenance = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const { item_name, item_type, issue, reported_by } = req.body;
    if (!item_name || !issue) return res.status(400).json({ success: false, message: 'Item name and issue are required.' });
    const code = `M-${Math.floor(100 + Math.random() * 900)}`;
    await pool.query(
      "INSERT INTO custodian_maintenance (school_id, request_code, item_name, item_type, issue, reported_by) VALUES (?, ?, ?, ?, ?, ?)",
      [schoolId, code, item_name, item_type || 'Furniture', issue, reported_by || req.user?.name || 'Custodian Staff']
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const forwardMaintenanceToIt = async (req, res) => {
  try {
    await ensureCustodianSchema();
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { id } = req.params;
    const [[row]] = await pool.query("SELECT * FROM custodian_maintenance WHERE id = ? AND school_id = ?", [id, schoolId]);
    if (!row) return res.status(404).json({ success: false, message: 'Repair request not found.' });

    await pool.query(
      "UPDATE custodian_maintenance SET status = 'Forwarded to IT Support', forwarded_to_it = 1 WHERE id = ? AND school_id = ?",
      [id, schoolId]
    );

    // Create real IT ticket in Help Desk
    const ticketCode = `T-${Math.floor(1000 + Math.random() * 9000)}`;
    await pool.query(
      `INSERT INTO it_tickets (school_id, ticket_code, title, description, requester_name, requester_role, category, priority, status)
       VALUES (?, ?, ?, ?, ?, 'custodian', 'Hardware', 'High', 'Open')`,
      [schoolId, ticketCode, `[Custodian Forward] ${row.item_name}`, row.issue, `${row.reported_by} (via Custodian)`]
    );

    await pool.query(
      "INSERT INTO custodian_dispatches (school_id, dispatch_type, item_summary, target_department, status) VALUES (?, 'Forward to IT', ?, 'IT Portal', 'Dispatched')",
      [schoolId, `${row.item_name} (${ticketCode})`]
    );

    await sendRoleNotification(schoolId, req.user?.id || 1, 'it', 'IT Help Desk', `Custodian Forwarded Hardware Issue (${ticketCode})`, `${row.item_name}: ${row.issue}`);
    return res.json({ success: true, ticket_code: ticketCode });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const resolveCustodianMaintenance = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    await pool.query("UPDATE custodian_maintenance SET status = 'Resolved' WHERE id = ? AND school_id = ?", [req.params.id, schoolId]);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 6. PREVENTIVE MAINTENANCE
export const getCustodianPreventive = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const [plans] = await pool.query("SELECT * FROM custodian_preventive WHERE school_id = ? ORDER BY scheduled_date ASC", [schoolId]);
    return res.json({ success: true, plans });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const createCustodianPreventive = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const { task, scheduled_date, frequency } = req.body;
    if (!task || !scheduled_date) return res.status(400).json({ success: false, message: 'Task and date are required.' });
    await pool.query(
      "INSERT INTO custodian_preventive (school_id, task, scheduled_date, frequency, status) VALUES (?, ?, ?, ?, 'Scheduled')",
      [schoolId, task, scheduled_date, frequency || 'Quarterly']
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const completeCustodianPreventive = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    await pool.query("UPDATE custodian_preventive SET status = 'Completed' WHERE id = ? AND school_id = ?", [req.params.id, schoolId]);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 7. INSPECTIONS
export const getCustodianInspections = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const [rooms] = await pool.query("SELECT * FROM custodian_inspections WHERE school_id = ? ORDER BY audit_date DESC, created_at DESC", [schoolId]);
    return res.json({ success: true, rooms });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const createCustodianInspection = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const { room_name, inspector, audit_date, status } = req.body;
    if (!room_name) return res.status(400).json({ success: false, message: 'Room name is required.' });
    await pool.query(
      "INSERT INTO custodian_inspections (school_id, room_name, inspector, audit_date, status) VALUES (?, ?, ?, ?, ?)",
      [schoolId, room_name, inspector || req.user?.name || 'Custodian', audit_date || new Date().toISOString().split('T')[0], status || 'Pass (All clean & secure)']
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 8. LOST & FOUND
export const getCustodianLostFound = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const [items] = await pool.query("SELECT * FROM custodian_lost_found WHERE school_id = ? ORDER BY FIELD(status, 'Unclaimed', 'Claimed'), created_at DESC", [schoolId]);
    return res.json({ success: true, items });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const createCustodianLostFound = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const { item_name, location, found_date } = req.body;
    if (!item_name || !location) return res.status(400).json({ success: false, message: 'Item and location are required.' });
    const code = `LF-${Math.floor(10 + Math.random() * 90)}`;
    await pool.query(
      "INSERT INTO custodian_lost_found (school_id, item_code, item_name, location, found_date, status) VALUES (?, ?, ?, ?, ?, 'Unclaimed')",
      [schoolId, code, item_name, location, found_date || new Date().toISOString().split('T')[0]]
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const claimCustodianLostFound = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    await pool.query(
      "UPDATE custodian_lost_found SET status = 'Claimed', claimed_by = ? WHERE id = ? AND school_id = ?",
      [req.body.claimed_by || 'Owner Verified', req.params.id, schoolId]
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 9. SUPPLIES & PROCUREMENT
export const getCustodianSupplies = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const [supplies] = await pool.query("SELECT * FROM custodian_supplies WHERE school_id = ? ORDER BY name ASC", [schoolId]);
    return res.json({ success: true, supplies });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const createCustodianSupply = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const { name, stock, unit, threshold } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Supply name is required.' });
    const code = `SUP-${Math.floor(10 + Math.random() * 90)}`;
    await pool.query(
      "INSERT INTO custodian_supplies (school_id, supply_code, name, stock, unit, threshold) VALUES (?, ?, ?, ?, ?, ?)",
      [schoolId, code, name, parseInt(stock || 0, 10), unit || 'Boxes', parseInt(threshold || 10, 10)]
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const requestSupplyProcurement = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const [[sup]] = await pool.query("SELECT * FROM custodian_supplies WHERE id = ? AND school_id = ?", [req.params.id, schoolId]);
    if (!sup) return res.status(404).json({ success: false, message: 'Supply item not found.' });

    await pool.query("UPDATE custodian_supplies SET request_sent = 1 WHERE id = ? AND school_id = ?", [req.params.id, schoolId]);
    await pool.query(
      "INSERT INTO custodian_dispatches (school_id, dispatch_type, item_summary, target_department, status) VALUES (?, 'Procurement Request', ?, 'Finance / Cashier', 'Sent to Finance')",
      [schoolId, `Restock ${sup.name} (Current: ${sup.stock} ${sup.unit})`]
    );
    await sendRoleNotification(schoolId, req.user?.id || 1, 'cashier', 'Procurement Request', `Custodian Supply Request: ${sup.name}`, `Current stock is ${sup.stock} ${sup.unit} (Threshold: ${sup.threshold}). Please review for procurement.`);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 10. DISPOSAL
export const getCustodianDisposal = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const [obsolete] = await pool.query("SELECT * FROM custodian_disposal WHERE school_id = ? ORDER BY created_at DESC", [schoolId]);
    return res.json({ success: true, obsolete });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const createCustodianDisposal = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const { item_name, reason, disposal_date, action_type } = req.body;
    if (!item_name || !reason) return res.status(400).json({ success: false, message: 'Item and reason are required.' });
    await pool.query(
      "INSERT INTO custodian_disposal (school_id, item_name, reason, disposal_date, action_type, status) VALUES (?, ?, ?, ?, ?, 'Pending')",
      [schoolId, item_name, reason, disposal_date || new Date().toISOString().split('T')[0], action_type || 'E-waste disposal']
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const completeCustodianDisposal = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    await pool.query("UPDATE custodian_disposal SET status = 'Disposed' WHERE id = ? AND school_id = ?", [req.params.id, schoolId]);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 11. REPORTS & DISPATCH TO ADMIN
export const getCustodianReports = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const [reports] = await pool.query("SELECT * FROM custodian_reports WHERE school_id = ? ORDER BY created_at DESC", [schoolId]);
    return res.json({ success: true, reports });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const createCustodianReport = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const { title, description, report_date } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Report title is required.' });
    const code = `REP-${Math.floor(10 + Math.random() * 90)}`;
    await pool.query(
      "INSERT INTO custodian_reports (school_id, report_code, title, description, report_date) VALUES (?, ?, ?, ?, ?)",
      [schoolId, code, title, description || '', report_date || new Date().toISOString().split('T')[0]]
    );
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const dispatchCustodianReport = async (req, res) => {
  try {
    await ensureCustodianSchema();
    const schoolId = req.school_id || 1;
    const [[rep]] = await pool.query("SELECT * FROM custodian_reports WHERE id = ? AND school_id = ?", [req.params.id, schoolId]);
    if (!rep) return res.status(404).json({ success: false, message: 'Report not found.' });

    await pool.query("UPDATE custodian_reports SET dispatched = 1 WHERE id = ? AND school_id = ?", [req.params.id, schoolId]);
    await pool.query(
      "INSERT INTO custodian_dispatches (school_id, dispatch_type, item_summary, target_department, status) VALUES (?, 'Facilities Audit Report', ?, 'School Administration', 'Sent to Admin')",
      [schoolId, rep.title]
    );
    await sendRoleNotification(schoolId, req.user?.id || 1, 'school_admin', 'Facilities Audit', `Custodian Audit Report: ${rep.title}`, rep.description || 'Submitted for administration review.');
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
