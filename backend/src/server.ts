import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth';
import activityLogRoutes from './routes/activityLogs';
import rfqRoutes from './routes/rfqs';
import vendorRoutes from './routes/vendors';
import quotationRoutes from './routes/quotations';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(cookieParser());

// Basic health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'VendorBridge API is running' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/activity-logs', activityLogRoutes);
app.use('/api/rfqs', rfqRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/quotations', quotationRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
