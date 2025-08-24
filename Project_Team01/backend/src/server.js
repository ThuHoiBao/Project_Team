import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/configdb.js'; // Kết nối với MongoDB
import authRoutes from './route/authRoutes.js'; // Import route auth
import cors from 'cors'; // Import CORS
import protectedRoutes from './route/protectedRoute.js'; // Import route bảo mật
dotenv.config();
connectDB();

const app = express();

// Sử dụng CORS để cho phép frontend gọi API từ các cổng khác
app.use(cors()); // Đảm bảo bạn có dòng này

app.use(express.json());  // Middleware để phân tích cú pháp dữ liệu JSON trong request

// Sử dụng route cho auth
app.use('/api/auth', authRoutes);
app.use('/api', protectedRoutes); 
const PORT = process.env.PORT || 8088;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
