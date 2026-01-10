import dotenv from 'dotenv';
import app from './src/app.js';
import connectDB from './src/config/db.js';
import User from './src/models/User.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const PORT = process.env.PORT || 5000;

// Connect to database
connectDB();

// Create default admin user if not exists
const createAdminUser = async () => {
  try {
    const adminExists = await User.findOne({ email: process.env.ADMIN_EMAIL });
    if (!adminExists) {
      await User.create({
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD, // Password will be hashed by pre-save hook
        role: 'admin',
      });
      console.log('Default admin user created!');
    }
  } catch (error) {
    console.error('Error creating admin user:', error.message);
  }
};

createAdminUser();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});