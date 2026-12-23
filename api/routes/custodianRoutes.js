import express from 'express';
import {
  getCustodianDashboard,
  getCustodianInventory,
  createCustodianInventory,
  updateCustodianInventory,
  deleteCustodianInventory,
  getCustodianBorrowing,
  createCustodianBorrowing,
  updateCustodianBorrowing,
  getCustodianReservations,
  createCustodianReservation,
  updateCustodianReservation,
  getCustodianMaintenance,
  createCustodianMaintenance,
  forwardMaintenanceToIt,
  resolveCustodianMaintenance,
  getCustodianPreventive,
  createCustodianPreventive,
  completeCustodianPreventive,
  getCustodianInspections,
  createCustodianInspection,
  getCustodianLostFound,
  createCustodianLostFound,
  claimCustodianLostFound,
  getCustodianSupplies,
  createCustodianSupply,
  requestSupplyProcurement,
  getCustodianDisposal,
  createCustodianDisposal,
  completeCustodianDisposal,
  getCustodianReports,
  createCustodianReport,
  dispatchCustodianReport
} from '../controllers/custodian/custodianController.js';

const router = express.Router();

router.get('/dashboard', getCustodianDashboard);

router.get('/inventory', getCustodianInventory);
router.post('/inventory', createCustodianInventory);
router.put('/inventory/:id', updateCustodianInventory);
router.delete('/inventory/:id', deleteCustodianInventory);

router.get('/borrowing', getCustodianBorrowing);
router.post('/borrowing', createCustodianBorrowing);
router.put('/borrowing/:id', updateCustodianBorrowing);

router.get('/reservations', getCustodianReservations);
router.post('/reservations', createCustodianReservation);
router.put('/reservations/:id', updateCustodianReservation);

router.get('/maintenance', getCustodianMaintenance);
router.post('/maintenance', createCustodianMaintenance);
router.post('/maintenance/:id/forward-it', forwardMaintenanceToIt);
router.put('/maintenance/:id/resolve', resolveCustodianMaintenance);

router.get('/preventive', getCustodianPreventive);
router.post('/preventive', createCustodianPreventive);
router.put('/preventive/:id/complete', completeCustodianPreventive);

router.get('/inspections', getCustodianInspections);
router.post('/inspections', createCustodianInspection);

router.get('/lost-found', getCustodianLostFound);
router.post('/lost-found', createCustodianLostFound);
router.put('/lost-found/:id/claim', claimCustodianLostFound);

router.get('/supplies', getCustodianSupplies);
router.post('/supplies', createCustodianSupply);
router.post('/supplies/:id/procure', requestSupplyProcurement);

router.get('/disposal', getCustodianDisposal);
router.post('/disposal', createCustodianDisposal);
router.put('/disposal/:id/complete', completeCustodianDisposal);

router.get('/reports', getCustodianReports);
router.post('/reports', createCustodianReport);
router.post('/reports/:id/dispatch', dispatchCustodianReport);

export default router;
