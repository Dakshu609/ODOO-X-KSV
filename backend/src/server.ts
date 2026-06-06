import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth';
import activityLogRoutes from './routes/activityLogs';
import rfqRoutes from './routes/rfqs';
import vendorRoutes from './routes/vendors';
import quotationRoutes from './routes/quotations';
import approvalRoutes from './routes/approvals';
import purchaseOrderRoutes from './routes/purchaseOrders';
import analyticsRoutes from './routes/analytics';
import notificationRoutes from './routes/notifications';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

// Basic health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'VendorBridge API is running' });
});

import { createServer } from "http";
import { initSocket } from "./socket";

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/activity-logs', activityLogRoutes);
app.use('/api/rfqs', rfqRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/quotations', quotationRoutes);
app.use('/api/approvals', approvalRoutes);
app.use('/api/purchase-orders', purchaseOrderRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/notifications', notificationRoutes);

const server = createServer(app);
initSocket(server);

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
