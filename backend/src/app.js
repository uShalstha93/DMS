import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import tenantRoutes from './routes/tenant.js';
import { authTenant } from './middleware/authTenant.js';
import documentRoutes from './routes/documents.js';
import chatRoutes from './routes/chat.js';
import notificationRoutes from './routes/notifications.js';
import userRoutes from './routes/users.js';
import branchRoutes from './routes/branches.js';
import staffRoutes from './routes/staff.js';
import memberRoutes from './routes/members.js';
import addressRoutes from './routes/address.js';
import loanRoutes from './routes/loans.js';
import loanRequestRoutes from './routes/loanRequests.js';
import loanApplicationRoutes from './routes/loanApplications.js';
import loanRulesRoutes from './routes/loanRules.js';
import loanPratigyaRoutes from './routes/loanPratigya.js';
import loanManjurinaamaRoutes from './routes/loanManjurinaama.js';
import loanPariwarikSwikritiRoutes from './routes/loanPariwarikSwikriti.js';
import loanDhitoTamasukRoutes from './routes/loanDhitoTamasuk.js';
import loanPersonalTamasukRoutes from './routes/loanPersonalTamasuk.js';
import loanPurposeRoutes from './routes/loanPurpose.js';
import loanMalpotRoutes from './routes/loanMalpot.js';
import loanNaapiSakhaRoutes from './routes/loanNaapiSakha.js';
import loanAnalysis5cRoutes from './routes/loanAnalysis5c.js';
import organizationRoutes from './routes/organization.js';
import uploadRoutes from './routes/uploads.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
// All uploads are served through an authenticated, tenant-scoped route (never public static)

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/tenant', tenantRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/documents', authTenant, documentRoutes);
app.use('/api/chat', authTenant, chatRoutes);
app.use('/api/notifications', authTenant, notificationRoutes);
app.use('/api/users', authTenant, userRoutes);
app.use('/api/branches', authTenant, branchRoutes);
app.use('/api/staff', authTenant, staffRoutes);
app.use('/api/members', authTenant, memberRoutes);
app.use('/api/address', authTenant, addressRoutes);
app.use('/api/loans', authTenant, loanRoutes);
app.use('/api/loan-requests', authTenant, loanRequestRoutes);
app.use('/api/loan-applications', authTenant, loanApplicationRoutes);
app.use('/api/loan-rules', authTenant, loanRulesRoutes);
app.use('/api/loan-pratigyas', authTenant, loanPratigyaRoutes);
app.use('/api/loan-manjurinaamas', authTenant, loanManjurinaamaRoutes);
app.use('/api/loan-pariwarik-swikriti', authTenant, loanPariwarikSwikritiRoutes);
app.use('/api/loan-dhito-tamasuk', authTenant, loanDhitoTamasukRoutes);
app.use('/api/loan-personal-tamasuk', authTenant, loanPersonalTamasukRoutes);
app.use('/api/loan-purposes', authTenant, loanPurposeRoutes);
app.use('/api/loan-malpot', authTenant, loanMalpotRoutes);
app.use('/api/loan-naapi-sakha', authTenant, loanNaapiSakhaRoutes);
app.use('/api/loan-analysis-5c', authTenant, loanAnalysis5cRoutes);
app.use('/api/organization', authTenant, organizationRoutes);
app.use('/api/uploads', authTenant, uploadRoutes);

app.use((_req, res) => res.status(404).json({ message: 'Not found' }));
app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong on the server' });
});

export default app;
