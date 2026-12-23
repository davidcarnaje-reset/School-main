import express from 'express';
import {
  getHrBenefits,
  createHrBenefit,
  updateHrBenefit,
  deleteHrBenefit,
  getHrDisciplinary,
  createHrDisciplinary,
  updateHrDisciplinary,
  getHrTraining,
  createHrTraining,
  updateHrTraining,
  deleteHrTraining
} from '../controllers/hr/hrModulesController.js';

const router = express.Router();

router.get('/benefits', getHrBenefits);
router.post('/benefits', createHrBenefit);
router.put('/benefits/:id', updateHrBenefit);
router.delete('/benefits/:id', deleteHrBenefit);

router.get('/disciplinary', getHrDisciplinary);
router.post('/disciplinary', createHrDisciplinary);
router.put('/disciplinary/:id', updateHrDisciplinary);

router.get('/training', getHrTraining);
router.post('/training', createHrTraining);
router.put('/training/:id', updateHrTraining);
router.delete('/training/:id', deleteHrTraining);

export default router;
