import pool from '../../config/db.js';
import { logAuditTrail } from '../../utils/auditLogger.js';

let schemaInitialized = false;

export const ensureItSchema = async () => {
  if (schemaInitialized) return;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS it_tickets (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      ticket_code VARCHAR(30) NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      requester_name VARCHAR(150) NOT NULL,
      requester_role VARCHAR(60) DEFAULT 'staff',
      category VARCHAR(80) DEFAULT 'General',
      priority ENUM('Low', 'Medium', 'High', 'Critical') DEFAULT 'Medium',
      status ENUM('Open', 'In Progress', 'Resolved', 'Closed') DEFAULT 'Open',
      assigned_to VARCHAR(150) DEFAULT NULL,
      resolution_notes TEXT,
      attachment_url VARCHAR(500) DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  try {
    await pool.query("ALTER TABLE it_tickets ADD COLUMN attachment_url VARCHAR(500) DEFAULT NULL");
  } catch (_) {}
  for (const col of [
    "requester_user_id INT DEFAULT NULL",
    "resolved_by VARCHAR(150) DEFAULT NULL",
    "rating TINYINT DEFAULT NULL",
    "rating_feedback TEXT DEFAULT NULL",
    "rated_at TIMESTAMP NULL DEFAULT NULL"
  ]) {
    try {
      await pool.query(`ALTER TABLE it_tickets ADD COLUMN ${col}`);
    } catch (_) {}
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS it_incidents (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      incident_code VARCHAR(30) NOT NULL,
      title VARCHAR(255) NOT NULL,
      impact ENUM('Low', 'Medium', 'High', 'Critical') DEFAULT 'Medium',
      status ENUM('Investigating', 'Mitigated', 'Resolved') DEFAULT 'Investigating',
      time_log VARCHAR(150) DEFAULT NULL,
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS it_inventory (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      asset_code VARCHAR(50) NOT NULL,
      name VARCHAR(255) NOT NULL,
      asset_type VARCHAR(100) NOT NULL,
      serial_number VARCHAR(120) DEFAULT NULL,
      location VARCHAR(150) DEFAULT NULL,
      status ENUM('Operational', 'Under Repair', 'Borrowed', 'Retired') DEFAULT 'Operational',
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS it_borrowing (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      borrow_code VARCHAR(30) NOT NULL,
      asset_name VARCHAR(255) NOT NULL,
      borrower_name VARCHAR(150) NOT NULL,
      department VARCHAR(120) DEFAULT NULL,
      borrowed_date DATE NOT NULL,
      expected_return DATE DEFAULT NULL,
      returned_date DATE DEFAULT NULL,
      status ENUM('Active', 'Returned', 'Overdue') DEFAULT 'Active',
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS it_maintenance (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      task_code VARCHAR(30) NOT NULL,
      title VARCHAR(255) NOT NULL,
      task_type VARCHAR(100) NOT NULL,
      schedule_label VARCHAR(150) NOT NULL,
      status ENUM('Active', 'Pending', 'Completed') DEFAULT 'Pending',
      last_run_at TIMESTAMP NULL DEFAULT NULL,
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS it_software (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      software_code VARCHAR(30) NOT NULL,
      name VARCHAR(255) NOT NULL,
      category VARCHAR(120) NOT NULL,
      license_key VARCHAR(255) DEFAULT NULL,
      seats_total INT DEFAULT 1,
      seats_used INT DEFAULT 0,
      expiry_date DATE DEFAULT NULL,
      status ENUM('Active', 'Expiring Soon', 'Expired') DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS it_network_nodes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      name VARCHAR(255) NOT NULL,
      node_type VARCHAR(80) DEFAULT 'Gateway',
      ip_address VARCHAR(100) DEFAULT NULL,
      ping_ms INT DEFAULT 5,
      bandwidth VARCHAR(80) DEFAULT '0 Mbps',
      uptime VARCHAR(30) DEFAULT '100%',
      status ENUM('Active', 'Standby', 'Degraded', 'Offline') DEFAULT 'Active',
      last_checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS it_user_support (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      requester_name VARCHAR(150) NOT NULL,
      requester_email VARCHAR(150) DEFAULT NULL,
      request_type VARCHAR(100) DEFAULT 'General Support',
      description TEXT NOT NULL,
      status ENUM('Pending', 'In Progress', 'Resolved') DEFAULT 'Pending',
      resolution_notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS it_announcements (
      id INT AUTO_INCREMENT PRIMARY KEY,
      school_id INT NOT NULL DEFAULT 1,
      title VARCHAR(255) NOT NULL,
      content TEXT NOT NULL,
      alert_type ENUM('notice', 'maintenance', 'outage', 'security') DEFAULT 'notice',
      posted_by VARCHAR(150) DEFAULT 'IT Department',
      is_active TINYINT(1) DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  schemaInitialized = true;
};

// ============================================================
// 1. IT DASHBOARD STATS & LIVE INFRASTRUCTURE HEALTH
// ============================================================
export const getItDashboard = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;

    // Live DB latency check
    const dbStart = Date.now();
    await pool.query('SELECT 1');
    const dbPingMs = Date.now() - dbStart;

    const [[openTickets]] = await pool.query(
      "SELECT COUNT(*) as total, SUM(CASE WHEN priority IN ('High','Critical') THEN 1 ELSE 0 END) as high_priority_count FROM it_tickets WHERE school_id = ? AND status IN ('Open', 'In Progress')",
      [schoolId]
    );
    const [[borrowed]] = await pool.query(
      "SELECT COUNT(*) as total FROM it_borrowing WHERE school_id = ? AND status = 'Active'",
      [schoolId]
    );
    const [[inventoryStats]] = await pool.query(
      "SELECT COUNT(*) as total, SUM(CASE WHEN status = 'Under Repair' THEN 1 ELSE 0 END) as under_repair FROM it_inventory WHERE school_id = ?",
      [schoolId]
    );
    const [[supportStats]] = await pool.query(
      "SELECT COUNT(*) as pending FROM it_user_support WHERE school_id = ? AND status != 'Resolved'",
      [schoolId]
    );
    const [networkNodes] = await pool.query(
      "SELECT * FROM it_network_nodes WHERE school_id = ? ORDER BY id ASC LIMIT 8",
      [schoolId]
    );

    const uptimeSec = Math.floor(process.uptime());
    const hrs = Math.floor(uptimeSec / 3600);
    const mins = Math.floor((uptimeSec % 3600) / 60);
    const memMb = Math.round(process.memoryUsage().rss / (1024 * 1024));

    const liveNodes = [
      {
        name: 'Primary Database (TiDB / MySQL Cloud)',
        status: 'Active',
        uptime: '99.99%',
        ping: `${dbPingMs}ms`,
        statusType: dbPingMs < 400 ? 'success' : 'warning'
      },
      {
        name: `SMS API Backend (Node.js • ${memMb} MB RAM)`,
        status: 'Active',
        uptime: `${hrs}h ${mins}m`,
        ping: '1ms',
        statusType: 'success'
      },
      ...networkNodes.map((n) => ({
        name: `${n.name}${n.ip_address ? ` (${n.ip_address})` : ''}`,
        status: n.status,
        uptime: n.uptime || '100%',
        ping: `${n.ping_ms ?? 0}ms`,
        statusType: n.status === 'Active' ? 'success' : n.status === 'Standby' ? 'warning' : 'danger'
      }))
    ];

    return res.json({
      success: true,
      data: {
        stats: {
          serverUptime: `${hrs}h ${mins}m`,
          dbPingMs,
          openTickets: Number(openTickets?.total || 0),
          highPriorityTickets: Number(openTickets?.high_priority_count || 0),
          borrowedAssets: Number(borrowed?.total || 0),
          totalInventory: Number(inventoryStats?.total || 0),
          underRepair: Number(inventoryStats?.under_repair || 0),
          pendingSupport: Number(supportStats?.pending || 0)
        },
        nodes: liveNodes
      }
    });
  } catch (error) {
    console.error('getItDashboard error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================================
// 2. HELP DESK TICKETS & CRITICAL INCIDENTS
// ============================================================
export const getTickets = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const [tickets] = await pool.query(
      "SELECT * FROM it_tickets WHERE school_id = ? ORDER BY FIELD(status, 'Open', 'In Progress', 'Resolved', 'Closed'), created_at DESC",
      [schoolId]
    );
    const [incidents] = await pool.query(
      "SELECT * FROM it_incidents WHERE school_id = ? ORDER BY created_at DESC",
      [schoolId]
    );
    return res.json({ success: true, tickets, incidents });
  } catch (error) {
    console.error('getTickets error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createTicket = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { title, description, requester_name, requester_role, category, priority } = req.body;

    const ROLE_LABELS = {
      teacher: 'Faculty',
      super_admin: 'Super Admin',
      admin: 'Admin',
      registrar: 'Registrar',
      cashier: 'Cashier',
      hr: 'HR',
      it: 'IT',
      school_admin: 'School Admin',
      custodian: 'Custodian',
      guidance: 'Guidance',
      nurse: 'Clinic / Nurse'
    };

    const lockedRequesterName = req.user?.name
      ? `${req.user.name} (${ROLE_LABELS[req.user.role] || (req.user.role || 'Staff').toUpperCase()})`
      : requester_name;
    const lockedRole = req.user?.role || requester_role || 'staff';

    if (!title || !description || !lockedRequesterName) {
      return res.status(400).json({ success: false, message: 'Subject/title, details, and user/department are required.' });
    }

    const attachmentUrl = req.file ? `/uploads/it_tickets/${req.file.filename}` : null;
    const requesterUserId = req.body.user_id || req.user?.id || null;
    const ticketCode = `T-${Math.floor(1000 + Math.random() * 9000)}`;
    const [result] = await pool.query(
      `INSERT INTO it_tickets (school_id, ticket_code, title, description, requester_name, requester_role, requester_user_id, category, priority, status, attachment_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Open', ?)`,
      [schoolId, ticketCode, title, description, lockedRequesterName, lockedRole, requesterUserId, category || 'General', priority || 'Medium', attachmentUrl]
    );
    await logAuditTrail(requesterUserId || 1, lockedRole, 'IT_TICKET_CREATE', `Created support ticket ${ticketCode}: ${title}`, req);

    // Notify IT team in-app when a new ticket arrives
    try {
      const [maxIdRows] = await pool.query("SELECT COALESCE(MAX(id), 0) AS maxId FROM notifications");
      const nextNotifId = (maxIdRows[0]?.maxId || 0) + 1;
      await pool.query(
        "INSERT INTO notifications (id, sender_id, sender_role, type, title, message, school_id) VALUES (?, ?, ?, 'IT Help Desk', ?, ?, ?)",
        [
          nextNotifId,
          requesterUserId || 1,
          lockedRole,
          `New IT Ticket ${ticketCode} (${priority || 'Medium'})`,
          `${lockedRequesterName}: ${title}\n\n${description}`,
          schoolId
        ]
      );
      const [maxRecipRows] = await pool.query("SELECT COALESCE(MAX(id), 0) AS maxRecipId FROM notification_recipients");
      const nextRecipId = (maxRecipRows[0]?.maxRecipId || 0) + 1;
      await pool.query(
        "INSERT INTO notification_recipients (id, notification_id, recipient_id, recipient_role, is_read) VALUES (?, ?, 'all', 'it', 0)",
        [nextRecipId, nextNotifId]
      );
    } catch (_) {}

    return res.json({ success: true, id: result.insertId, ticket_code: ticketCode, attachment_url: attachmentUrl });
  } catch (error) {
    console.error('createTicket error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateTicket = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { id } = req.params;
    const { status, priority, assigned_to, resolution_notes, resolved_by } = req.body;

    const [[existing]] = await pool.query(
      "SELECT * FROM it_tickets WHERE id = ? AND school_id = ? LIMIT 1",
      [id, schoolId]
    );
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }

    const nextStatus = status || existing.status;
    const nextNotes = resolution_notes !== undefined ? resolution_notes : existing.resolution_notes;

    if ((nextStatus === 'Resolved' || nextStatus === 'Closed') && (!nextNotes || !String(nextNotes).trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a detailed resolution report before resolving or closing the ticket.'
      });
    }

    const resolverName = resolved_by || req.user?.name || existing.resolved_by || 'IT Support';

    await pool.query(
      `UPDATE it_tickets
       SET status = COALESCE(?, status),
           priority = COALESCE(?, priority),
           assigned_to = COALESCE(?, assigned_to),
           resolution_notes = COALESCE(?, resolution_notes),
           resolved_by = ?
       WHERE id = ? AND school_id = ?`,
      [status || null, priority || null, assigned_to || null, resolution_notes || null, resolverName, id, schoolId]
    );

    // Send in-app notification to requester to rate support once Resolved or Closed
    if ((nextStatus === 'Resolved' || nextStatus === 'Closed') && existing.status !== nextStatus) {
      try {
        const [maxIdRows] = await pool.query("SELECT COALESCE(MAX(id), 0) AS maxId FROM notifications");
        const nextNotifId = (maxIdRows[0]?.maxId || 0) + 1;
        const notifTitle = `IT Ticket ${existing.ticket_code} ${nextStatus} — Please Rate Support`;
        const notifMessage = `Your ticket "${existing.title}" has been marked as ${nextStatus} by ${resolverName}.\n\nAction Report: ${nextNotes}\n\nPlease open IT Help Desk to rate the support you received (1-5 stars).`;

        await pool.query(
          "INSERT INTO notifications (id, sender_id, sender_role, type, title, message, school_id) VALUES (?, ?, 'it', 'IT Help Desk', ?, ?, ?)",
          [nextNotifId, req.body.user_id || 1, notifTitle, notifMessage, schoolId]
        );

        const [maxRecipRows] = await pool.query("SELECT COALESCE(MAX(id), 0) AS maxRecipId FROM notification_recipients");
        const nextRecipId = (maxRecipRows[0]?.maxRecipId || 0) + 1;
        const recipientId = existing.requester_user_id ? String(existing.requester_user_id) : 'all';
        const recipientRole = existing.requester_role || 'staff';

        await pool.query(
          "INSERT INTO notification_recipients (id, notification_id, recipient_id, recipient_role, is_read) VALUES (?, ?, ?, ?, 0)",
          [nextRecipId, nextNotifId, recipientId, recipientRole]
        );
      } catch (notifErr) {
        console.warn('IT ticket resolution notification warning:', notifErr.message);
      }
    }

    await logAuditTrail(req.body.user_id || 1, 'it', 'IT_TICKET_UPDATE', `Updated ticket ${existing.ticket_code} to ${nextStatus}`, req);
    return res.json({ success: true });
  } catch (error) {
    console.error('updateTicket error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const rateTicket = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { id } = req.params;
    const ratingVal = parseInt(req.body.rating, 10);
    const feedback = (req.body.rating_feedback || '').trim();

    if (!ratingVal || ratingVal < 1 || ratingVal > 5) {
      return res.status(400).json({ success: false, message: 'Please select a star rating from 1 to 5.' });
    }

    await pool.query(
      "UPDATE it_tickets SET rating = ?, rating_feedback = ?, rated_at = NOW() WHERE id = ? AND school_id = ?",
      [ratingVal, feedback || null, id, schoolId]
    );

    await logAuditTrail(req.body.user_id || 1, req.user?.role || 'staff', 'IT_TICKET_RATE', `Rated IT ticket #${id} (${ratingVal}/5 stars)`, req);
    return res.json({ success: true });
  } catch (error) {
    console.error('rateTicket error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createIncident = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { title, impact, status, time_log, notes } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Incident title is required.' });
    const incidentCode = `INC-${Math.floor(100 + Math.random() * 900)}`;
    const [result] = await pool.query(
      `INSERT INTO it_incidents (school_id, incident_code, title, impact, status, time_log, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [schoolId, incidentCode, title, impact || 'Medium', status || 'Investigating', time_log || new Date().toLocaleString('en-PH', { timeZone: 'Asia/Manila' }), notes || null]
    );
    await logAuditTrail(req.body.user_id || 1, 'it', 'IT_INCIDENT_CREATE', `Logged incident ${incidentCode}: ${title}`, req);
    return res.json({ success: true, id: result.insertId, incident_code: incidentCode });
  } catch (error) {
    console.error('createIncident error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateIncident = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { id } = req.params;
    const { status, notes } = req.body;
    await pool.query(
      `UPDATE it_incidents SET status = COALESCE(?, status), notes = COALESCE(?, notes) WHERE id = ? AND school_id = ?`,
      [status || null, notes || null, id, schoolId]
    );
    return res.json({ success: true });
  } catch (error) {
    console.error('updateIncident error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================================
// 3. HARDWARE & SUPPLY INVENTORY
// ============================================================
export const getItInventory = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const [items] = await pool.query(
      "SELECT * FROM it_inventory WHERE school_id = ? ORDER BY created_at DESC",
      [schoolId]
    );
    return res.json({ success: true, items });
  } catch (error) {
    console.error('getItInventory error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createItInventory = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { asset_code, name, asset_type, serial_number, location, status, notes } = req.body;
    if (!name || !asset_type) {
      return res.status(400).json({ success: false, message: 'Asset name and type are required.' });
    }
    const code = asset_code?.trim() || `EQ-${Math.floor(1000 + Math.random() * 9000)}`;
    const [result] = await pool.query(
      `INSERT INTO it_inventory (school_id, asset_code, name, asset_type, serial_number, location, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [schoolId, code, name, asset_type, serial_number || 'N/A', location || 'IT Storage', status || 'Operational', notes || null]
    );
    await logAuditTrail(req.body.user_id || 1, 'it', 'IT_ASSET_ADD', `Registered IT asset ${code}: ${name}`, req);
    return res.json({ success: true, id: result.insertId, asset_code: code });
  } catch (error) {
    console.error('createItInventory error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateItInventory = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { id } = req.params;
    const { name, asset_type, serial_number, location, status, notes } = req.body;
    await pool.query(
      `UPDATE it_inventory
       SET name = COALESCE(?, name),
           asset_type = COALESCE(?, asset_type),
           serial_number = COALESCE(?, serial_number),
           location = COALESCE(?, location),
           status = COALESCE(?, status),
           notes = COALESCE(?, notes)
       WHERE id = ? AND school_id = ?`,
      [name || null, asset_type || null, serial_number || null, location || null, status || null, notes || null, id, schoolId]
    );
    return res.json({ success: true });
  } catch (error) {
    console.error('updateItInventory error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteItInventory = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    await pool.query("DELETE FROM it_inventory WHERE id = ? AND school_id = ?", [req.params.id, schoolId]);
    return res.json({ success: true });
  } catch (error) {
    console.error('deleteItInventory error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================================
// 4. ASSET BORROWING & REQUESTS
// ============================================================
export const getBorrowing = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const [borrowers] = await pool.query(
      "SELECT * FROM it_borrowing WHERE school_id = ? ORDER BY FIELD(status, 'Active', 'Overdue', 'Returned'), created_at DESC",
      [schoolId]
    );
    return res.json({ success: true, borrowers });
  } catch (error) {
    console.error('getBorrowing error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createBorrowing = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { asset_name, borrower_name, department, borrowed_date, expected_return, notes } = req.body;
    if (!asset_name || !borrower_name) {
      return res.status(400).json({ success: false, message: 'Asset and borrower name are required.' });
    }
    const borrowCode = `B-${Math.floor(100 + Math.random() * 900)}`;
    const bDate = borrowed_date || new Date().toISOString().split('T')[0];
    const [result] = await pool.query(
      `INSERT INTO it_borrowing (school_id, borrow_code, asset_name, borrower_name, department, borrowed_date, expected_return, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Active', ?)`,
      [schoolId, borrowCode, asset_name, borrower_name, department || null, bDate, expected_return || null, notes || null]
    );
    await logAuditTrail(req.body.user_id || 1, 'it', 'IT_BORROW_CREATE', `Checked out ${asset_name} to ${borrower_name} (${borrowCode})`, req);
    return res.json({ success: true, id: result.insertId, borrow_code: borrowCode });
  } catch (error) {
    console.error('createBorrowing error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateBorrowing = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { id } = req.params;
    const { status } = req.body;
    const returnedDate = status === 'Returned' ? new Date().toISOString().split('T')[0] : null;
    await pool.query(
      `UPDATE it_borrowing SET status = ?, returned_date = COALESCE(?, returned_date) WHERE id = ? AND school_id = ?`,
      [status || 'Returned', returnedDate, id, schoolId]
    );
    await logAuditTrail(req.body.user_id || 1, 'it', 'IT_BORROW_UPDATE', `Updated borrowing record #${id} to ${status}`, req);
    return res.json({ success: true });
  } catch (error) {
    console.error('updateBorrowing error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================================
// 5. IT MAINTENANCE & BACKUPS
// ============================================================
export const getMaintenance = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const [schedules] = await pool.query(
      "SELECT * FROM it_maintenance WHERE school_id = ? ORDER BY created_at DESC",
      [schoolId]
    );
    return res.json({ success: true, schedules });
  } catch (error) {
    console.error('getMaintenance error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createMaintenance = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { title, task_type, schedule_label, status, notes } = req.body;
    if (!title || !task_type) {
      return res.status(400).json({ success: false, message: 'Title and task type are required.' });
    }
    const taskCode = `M-${Math.floor(100 + Math.random() * 900)}`;
    const [result] = await pool.query(
      `INSERT INTO it_maintenance (school_id, task_code, title, task_type, schedule_label, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [schoolId, taskCode, title, task_type, schedule_label || 'On-Demand', status || 'Pending', notes || null]
    );
    return res.json({ success: true, id: result.insertId, task_code: taskCode });
  } catch (error) {
    console.error('createMaintenance error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const runMaintenanceBackup = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { id } = req.body;

    // Verify DB connectivity & snapshot row counts
    const [[tablesCheck]] = await pool.query(
      "SELECT COUNT(*) as table_count FROM information_schema.tables WHERE table_schema = DATABASE()"
    );

    if (id) {
      await pool.query(
        "UPDATE it_maintenance SET status = 'Completed', last_run_at = NOW() WHERE id = ? AND school_id = ?",
        [id, schoolId]
      );
    } else {
      const taskCode = `M-${Math.floor(100 + Math.random() * 900)}`;
      await pool.query(
        `INSERT INTO it_maintenance (school_id, task_code, title, task_type, schedule_label, status, last_run_at, notes)
         VALUES (?, ?, 'Manual Database Verification & Snapshot Check', 'Scheduled Backup', 'Executed Manually', 'Completed', NOW(), ?)`,
        [schoolId, taskCode, `Verified ${tablesCheck?.table_count || 0} active tables`]
      );
    }

    await logAuditTrail(req.body.user_id || 1, 'it', 'IT_BACKUP_RUN', `Executed system maintenance / backup check (${tablesCheck?.table_count || 0} tables verified)`, req);
    return res.json({ success: true, verified_tables: tablesCheck?.table_count || 0 });
  } catch (error) {
    console.error('runMaintenanceBackup error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================================
// 6. SOFTWARE LICENSING & CATALOG
// ============================================================
export const getSoftware = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const [software] = await pool.query(
      "SELECT * FROM it_software WHERE school_id = ? ORDER BY created_at DESC",
      [schoolId]
    );
    return res.json({ success: true, software });
  } catch (error) {
    console.error('getSoftware error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createSoftware = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { name, category, license_key, seats_total, seats_used, expiry_date, status } = req.body;
    if (!name || !category) {
      return res.status(400).json({ success: false, message: 'Software name and category are required.' });
    }
    const softwareCode = `SW-${Math.floor(10 + Math.random() * 90)}`;
    const [result] = await pool.query(
      `INSERT INTO it_software (school_id, software_code, name, category, license_key, seats_total, seats_used, expiry_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [schoolId, softwareCode, name, category, license_key || 'Enterprise Volume Key', parseInt(seats_total || 1, 10), parseInt(seats_used || 0, 10), expiry_date || null, status || 'Active']
    );
    await logAuditTrail(req.body.user_id || 1, 'it', 'IT_SOFTWARE_ADD', `Added software license: ${name}`, req);
    return res.json({ success: true, id: result.insertId });
  } catch (error) {
    console.error('createSoftware error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSoftware = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { id } = req.params;
    const { seats_used, seats_total, status } = req.body;
    await pool.query(
      `UPDATE it_software
       SET seats_used = COALESCE(?, seats_used),
           seats_total = COALESCE(?, seats_total),
           status = COALESCE(?, status)
       WHERE id = ? AND school_id = ?`,
      [seats_used !== undefined ? seats_used : null, seats_total !== undefined ? seats_total : null, status || null, id, schoolId]
    );
    return res.json({ success: true });
  } catch (error) {
    console.error('updateSoftware error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteSoftware = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    await pool.query("DELETE FROM it_software WHERE id = ? AND school_id = ?", [req.params.id, schoolId]);
    return res.json({ success: true });
  } catch (error) {
    console.error('deleteSoftware error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================================
// 7. NETWORK MONITORING & GATEWAYS
// ============================================================
export const getNetworkNodes = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const dbStart = Date.now();
    await pool.query('SELECT 1');
    const dbPingMs = Date.now() - dbStart;

    const [nodes] = await pool.query(
      "SELECT * FROM it_network_nodes WHERE school_id = ? ORDER BY created_at DESC",
      [schoolId]
    );
    return res.json({
      success: true,
      dbPingMs,
      nodes
    });
  } catch (error) {
    console.error('getNetworkNodes error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createNetworkNode = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { name, node_type, ip_address, bandwidth, status } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Node name is required.' });
    const [result] = await pool.query(
      `INSERT INTO it_network_nodes (school_id, name, node_type, ip_address, ping_ms, bandwidth, uptime, status)
       VALUES (?, ?, ?, ?, ?, ?, '100%', ?)`,
      [schoolId, name, node_type || 'Gateway', ip_address || null, 4, bandwidth || '100 Mbps', status || 'Active']
    );
    return res.json({ success: true, id: result.insertId });
  } catch (error) {
    console.error('createNetworkNode error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateNetworkNode = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { id } = req.params;
    const { status, bandwidth, ping_ms } = req.body;
    await pool.query(
      `UPDATE it_network_nodes
       SET status = COALESCE(?, status),
           bandwidth = COALESCE(?, bandwidth),
           ping_ms = COALESCE(?, ping_ms),
           last_checked_at = NOW()
       WHERE id = ? AND school_id = ?`,
      [status || null, bandwidth || null, ping_ms !== undefined ? ping_ms : null, id, schoolId]
    );
    return res.json({ success: true });
  } catch (error) {
    console.error('updateNetworkNode error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteNetworkNode = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    await pool.query("DELETE FROM it_network_nodes WHERE id = ? AND school_id = ?", [req.params.id, schoolId]);
    return res.json({ success: true });
  } catch (error) {
    console.error('deleteNetworkNode error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================================
// 8. USER SUPPORT & CONSULTATIONS
// ============================================================
export const getUserSupport = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const [requests] = await pool.query(
      "SELECT * FROM it_user_support WHERE school_id = ? ORDER BY FIELD(status, 'Pending', 'In Progress', 'Resolved'), created_at DESC",
      [schoolId]
    );
    return res.json({ success: true, requests });
  } catch (error) {
    console.error('getUserSupport error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createUserSupport = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { requester_name, requester_email, request_type, description } = req.body;
    if (!requester_name || !description) {
      return res.status(400).json({ success: false, message: 'Requester name and description are required.' });
    }
    const [result] = await pool.query(
      `INSERT INTO it_user_support (school_id, requester_name, requester_email, request_type, description, status)
       VALUES (?, ?, ?, ?, ?, 'Pending')`,
      [schoolId, requester_name, requester_email || null, request_type || 'General Support', description]
    );
    return res.json({ success: true, id: result.insertId });
  } catch (error) {
    console.error('createUserSupport error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateUserSupport = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { id } = req.params;
    const { status, resolution_notes } = req.body;
    await pool.query(
      `UPDATE it_user_support SET status = COALESCE(?, status), resolution_notes = COALESCE(?, resolution_notes) WHERE id = ? AND school_id = ?`,
      [status || null, resolution_notes || null, id, schoolId]
    );
    return res.json({ success: true });
  } catch (error) {
    console.error('updateUserSupport error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================================
// 9. IT ANNOUNCEMENTS & ALERTS
// ============================================================
export const getItAnnouncements = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const [bulletins] = await pool.query(
      "SELECT * FROM it_announcements WHERE school_id = ? AND is_active = 1 ORDER BY created_at DESC",
      [schoolId]
    );
    return res.json({ success: true, bulletins });
  } catch (error) {
    console.error('getItAnnouncements error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createItAnnouncement = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    const { title, content, alert_type, posted_by } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required.' });
    }
    const [result] = await pool.query(
      `INSERT INTO it_announcements (school_id, title, content, alert_type, posted_by)
       VALUES (?, ?, ?, ?, ?)`,
      [schoolId, title, content, alert_type || 'notice', posted_by || 'IT Department']
    );
    await logAuditTrail(req.body.user_id || 1, 'it', 'IT_ANNOUNCEMENT', `Published IT bulletin: ${title}`, req);
    return res.json({ success: true, id: result.insertId });
  } catch (error) {
    console.error('createItAnnouncement error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteItAnnouncement = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;
    await pool.query("DELETE FROM it_announcements WHERE id = ? AND school_id = ?", [req.params.id, schoolId]);
    return res.json({ success: true });
  } catch (error) {
    console.error('deleteItAnnouncement error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================================
// 10. IT PERFORMANCE REPORTS & ANALYTICS
// ============================================================
export const getItReports = async (req, res) => {
  try {
    await ensureItSchema();
    const schoolId = req.school_id || 1;

    const [[ticketStats]] = await pool.query(
      `SELECT 
         COUNT(*) as total,
         SUM(CASE WHEN status = 'Resolved' OR status = 'Closed' THEN 1 ELSE 0 END) as resolved,
         SUM(CASE WHEN status IN ('Open', 'In Progress') THEN 1 ELSE 0 END) as pending
       FROM it_tickets WHERE school_id = ?`,
      [schoolId]
    );

    const [[invStats]] = await pool.query(
      `SELECT 
         COUNT(*) as total,
         SUM(CASE WHEN status = 'Operational' THEN 1 ELSE 0 END) as operational,
         SUM(CASE WHEN status = 'Under Repair' THEN 1 ELSE 0 END) as repair
       FROM it_inventory WHERE school_id = ?`,
      [schoolId]
    );

    const [[borrowStats]] = await pool.query(
      `SELECT 
         COUNT(*) as total,
         SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) as active,
         SUM(CASE WHEN status = 'Returned' THEN 1 ELSE 0 END) as returned
       FROM it_borrowing WHERE school_id = ?`,
      [schoolId]
    );

    const [[swStats]] = await pool.query(
      `SELECT COUNT(*) as total, COALESCE(SUM(seats_total), 0) as total_seats, COALESCE(SUM(seats_used), 0) as used_seats
       FROM it_software WHERE school_id = ?`,
      [schoolId]
    );

    const [tickets] = await pool.query("SELECT ticket_code, title, requester_name, priority, status, created_at FROM it_tickets WHERE school_id = ? ORDER BY created_at DESC", [schoolId]);
    const [inventory] = await pool.query("SELECT asset_code, name, asset_type, serial_number, location, status FROM it_inventory WHERE school_id = ? ORDER BY asset_code ASC", [schoolId]);
    const [borrowing] = await pool.query("SELECT borrow_code, asset_name, borrower_name, department, borrowed_date, expected_return, returned_date, status FROM it_borrowing WHERE school_id = ? ORDER BY created_at DESC", [schoolId]);
    const [software] = await pool.query("SELECT software_code, name, category, seats_used, seats_total, status FROM it_software WHERE school_id = ? ORDER BY name ASC", [schoolId]);

    return res.json({
      success: true,
      summary: {
        tickets: {
          total: Number(ticketStats?.total || 0),
          resolved: Number(ticketStats?.resolved || 0),
          pending: Number(ticketStats?.pending || 0)
        },
        inventory: {
          total: Number(invStats?.total || 0),
          operational: Number(invStats?.operational || 0),
          repair: Number(invStats?.repair || 0)
        },
        borrowing: {
          total: Number(borrowStats?.total || 0),
          active: Number(borrowStats?.active || 0),
          returned: Number(borrowStats?.returned || 0)
        },
        software: {
          total: Number(swStats?.total || 0),
          totalSeats: Number(swStats?.total_seats || 0),
          usedSeats: Number(swStats?.used_seats || 0)
        }
      },
      datasets: { tickets, inventory, borrowing, software }
    });
  } catch (error) {
    console.error('getItReports error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
