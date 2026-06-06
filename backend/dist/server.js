"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const auth_1 = __importDefault(require("./routes/auth"));
const activityLogs_1 = __importDefault(require("./routes/activityLogs"));
const rfqs_1 = __importDefault(require("./routes/rfqs"));
const vendors_1 = __importDefault(require("./routes/vendors"));
const quotations_1 = __importDefault(require("./routes/quotations"));
const approvals_1 = __importDefault(require("./routes/approvals"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
const corsOptions = {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
};
app.use((0, cors_1.default)(corsOptions));
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
// Basic health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'VendorBridge API is running' });
});
// API Routes
app.use('/api/auth', auth_1.default);
app.use('/api/activity-logs', activityLogs_1.default);
app.use('/api/rfqs', rfqs_1.default);
app.use('/api/vendors', vendors_1.default);
app.use('/api/quotations', quotations_1.default);
app.use('/api/approvals', approvals_1.default);
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
