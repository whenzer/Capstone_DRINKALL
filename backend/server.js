import express from 'express';
import dotenv from 'dotenv';
import userRoutes from './routes/user.route.js';
import adminRoutes from './routes/admin.route.js';
import { connectDB } from './config/db.js';
import protectedRoutes from './routes/protected.route.js';
import cors from 'cors';
import { configureCloudinary } from './config/cloudinary.js';
import landingRoutes from './routes/landing.route.js';
import stripeRoutes from './routes/stripe.route.js';
import shopRoutes from './routes/shop.route.js';
import aftershipRoutes from './routes/aftership.route.js';
import blogRoutes from './routes/blog.route.js';
import raffleRoutes from './routes/raffle.route.js';
import agenda from './config/agenda.js';
import collectionRoutes from './routes/collection.route.js';

dotenv.config();
configureCloudinary();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:5174',
    'https://drinkall.vercel.app'
  ],
  credentials: true 
}));

(async () => {
  try {
    await agenda.start();
    console.log('Agenda started successfully');
  } catch (error) {
    console.error('Error starting Agenda:', error);
  }
})();
app.use('/api/aftership', aftershipRoutes);
app.use('/api/stripe', stripeRoutes);
app.use(express.json({ limit: '20mb' }));
app.use('/api/user', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/protected', protectedRoutes);
app.use('/landing', landingRoutes);
app.use('/shop', shopRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/raffles', raffleRoutes);
app.use('/api/admin/collections', collectionRoutes);

// default route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to DrinkAll API' });
});

app.listen(PORT, () => {
  connectDB();
  console.log(`Server is running on port ${PORT}`);
});