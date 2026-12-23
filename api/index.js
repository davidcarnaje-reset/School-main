import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './controllers/auth/authRouter.js';
import lmsRoutes from './routes/lmsRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import cashierRoutes from './routes/cashierRoutes.js';
import registrarRoutes from './routes/registrarRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import smokeTestRoutes from './routes/smokeTest.js';
import adminRoutes from './routes/adminRoutes.js';
import teacherRoutes from './routes/teacherRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import schoolRoutes from './routes/schoolRoutes.js';
import guidanceRoutes from './routes/guidanceRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import employeePortalRoutes from './routes/employeePortalRoutes.js';
import itRoutes from './routes/itRoutes.js';
import custodianRoutes from './routes/custodianRoutes.js';
import hrRoutes from './routes/hrRoutes.js';
import { getPublicPromotions } from './controllers/admin/promotion.js';
import {
  securityHeaders,
  compressResponse,
  authRateLimiter,
  apiRateLimiter,
  verifyApiAuth
} from './middleware/security.js';

// I-load ang environment variables
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
app.disable('x-powered-by');

// Global Middlewares (Security, Compression & Multi-Tenant)
app.use(securityHeaders);
app.use(compressResponse);
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-school-id']
}));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Global multi-tenant school extractor middleware
app.use((req, res, next) => {
  const schoolId = req.headers['x-school-id'] || req.query.school_id;
  req.school_id = schoolId ? parseInt(schoolId, 10) : 1;
  next();
});

// Rate limiting & JWT API Protection
app.use('/api/auth', authRateLimiter);
app.use('/api', apiRateLimiter, verifyApiAuth);

// =======================================================
// [ ROUTE MAPPER: IMIMITATE NATIN ANG ATING PHP FOLDER TREE ]
// =======================================================

// 1. Auth Branch (Na-convert na sa Yugto 4)
app.use('/api/auth', authRoutes);

// Schools Branch (Multi-Tenant)
app.use('/api/schools', schoolRoutes);

// 1.5. Admin Branch (Branding Engine, etc.)
app.use('/api/admin', adminRoutes);

// 1.6. Static Asset Serving
app.use('/api/uploads', express.static('uploads'));

// 1.7. Public Landing Page Banners
app.get('/api/public/promotions', getPublicPromotions);
app.get('/api/public/get_promotions.php', getPublicPromotions);



// 2. LMS Branch
app.use('/api/lms', lmsRoutes);

// 3. Messages Branch
app.use('/api/messages', messageRoutes);

// 4. Notifications Branch
app.use('/api/notifications', notificationRoutes);

// 5. Cashier Branch
app.use('/api/cashier', cashierRoutes);

// 6. Registrar Branch
app.use('/api/registrar', registrarRoutes);

// 7. Student Portal General Data
app.use('/api/student', studentRoutes);

// 7.5. Teacher Portal
app.use('/api/teacher', teacherRoutes);

// 7.6. User Settings
app.use('/api/settings', settingsRoutes);

// 7.7. Guidance Counseling Portal
app.use('/api/guidance', guidanceRoutes);

// 7.8. School Health & Clinic Portal
app.use('/api/health', healthRoutes);

// 7.9. Employee Payroll & Self-Service Portal
app.use('/api/employee-portal', employeePortalRoutes);

// 7.10. IT Operations & Infrastructure Portal
app.use('/api/it', itRoutes);

// 7.11. Property Custodian Portal
app.use('/api/custodian', custodianRoutes);

// 7.12. HR Modules (Benefits, Disciplinary, Training)
app.use('/api/hr', hrRoutes);

// 8. Health & Utility Endpoints (for Vercel)
app.use('/api/test', smokeTestRoutes);

// Global Fallback Error Handler
app.use((req, res) => {
  res.status(404).json({ status: "error", message: "Endpoint not found in SMS Cloud API" });
});

export default app;
