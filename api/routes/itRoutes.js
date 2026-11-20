import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import {
  getItDashboard,
  getTickets,
  createTicket,
  updateTicket,
  rateTicket,
  createIncident,
  updateIncident,
  getItInventory,
  createItInventory,
  updateItInventory,
  deleteItInventory,
  getBorrowing,
  createBorrowing,
  updateBorrowing,
  getMaintenance,
  createMaintenance,
  runMaintenanceBackup,
  getSoftware,
  createSoftware,
  updateSoftware,
  deleteSoftware,
  getNetworkNodes,
  createNetworkNode,
  updateNetworkNode,
  deleteNetworkNode,
  getUserSupport,
  createUserSupport,
  updateUserSupport,
  getItAnnouncements,
  createItAnnouncement,
  deleteItAnnouncement,
  getItReports
} from '../controllers/it/itController.js';

const router = express.Router();

const ticketPhotoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads/it_tickets';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.png';
    cb(null, `ticket_${Date.now()}_${Math.round(Math.random() * 1e5)}${ext}`);
  }
});

const uploadTicketPhoto = multer({
  storage: ticketPhotoStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed for ticket attachments.'));
    }
  }
});

// Dashboard
router.get('/dashboard', getItDashboard);

// Help Desk Tickets & Incidents
router.get('/tickets', getTickets);
router.post('/tickets', uploadTicketPhoto.single('photo'), createTicket);
router.put('/tickets/:id', updateTicket);
router.post('/tickets/:id/rate', rateTicket);
router.post('/incidents', createIncident);
router.put('/incidents/:id', updateIncident);

// Hardware Inventory
router.get('/inventory', getItInventory);
router.post('/inventory', createItInventory);
router.put('/inventory/:id', updateItInventory);
router.delete('/inventory/:id', deleteItInventory);

// Asset Borrowing
router.get('/borrowing', getBorrowing);
router.post('/borrowing', createBorrowing);
router.put('/borrowing/:id', updateBorrowing);

// Maintenance & Backups
router.get('/maintenance', getMaintenance);
router.post('/maintenance', createMaintenance);
router.post('/maintenance/run-backup', runMaintenanceBackup);

// Software Licensing
router.get('/software', getSoftware);
router.post('/software', createSoftware);
router.put('/software/:id', updateSoftware);
router.delete('/software/:id', deleteSoftware);

// Network Monitoring
router.get('/network', getNetworkNodes);
router.post('/network', createNetworkNode);
router.put('/network/:id', updateNetworkNode);
router.delete('/network/:id', deleteNetworkNode);

// User Support
router.get('/support', getUserSupport);
router.post('/support', createUserSupport);
router.put('/support/:id', updateUserSupport);

// Announcements
router.get('/announcements', getItAnnouncements);
router.post('/announcements', createItAnnouncement);
router.delete('/announcements/:id', deleteItAnnouncement);

// Reports
router.get('/reports', getItReports);

export default router;
