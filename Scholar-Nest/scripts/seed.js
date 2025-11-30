const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI is not defined');
  process.exit(1);
}

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, sparse: true },
  mobile: { type: String, unique: true, sparse: true },
  password: String,
  userType: { type: String, enum: ['buyer', 'agent', 'builder'], default: 'buyer' },
  googleId: String,
  image: String,
  provider: { type: String, enum: ['credentials', 'google'], default: 'credentials' },
  emailVerified: Date,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', UserSchema);

async function seedDatabase() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Check if users already exist
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      console.log(`⚠️ Database already has ${existingUsers} users. Skipping seed.`);
      await mongoose.connection.close();
      process.exit(0);
    }

    // Create test users
    const hashedPassword = await bcrypt.hash('password123', 10);
    const testUsers = [
      {
        name: 'John Student',
        email: 'student@test.com',
        mobile: '8700802686',
        password: hashedPassword,
        userType: 'buyer',
        provider: 'credentials',
        emailVerified: new Date(),
      },
      {
        name: 'Jane Landlord',
        email: 'landlord@test.com',
        mobile: '9876543210',
        password: hashedPassword,
        userType: 'agent',
        provider: 'credentials',
        emailVerified: new Date(),
      },
      {
        name: 'Bob Builder',
        email: 'builder@test.com',
        mobile: '9123456789',
        password: hashedPassword,
        userType: 'builder',
        provider: 'credentials',
        emailVerified: new Date(),
      },
    ];

    const result = await User.insertMany(testUsers);
    console.log(`✅ Successfully created ${result.length} test users`);
    console.log('\nTest Credentials:');
    console.log('─────────────────────────────────────');
    console.log('Student Account:');
    console.log('  Mobile: 8700802686');
    console.log('  Email: student@test.com');
    console.log('  Password: password123');
    console.log('─────────────────────────────────────');
    console.log('Landlord Account:');
    console.log('  Mobile: 9876543210');
    console.log('  Email: landlord@test.com');
    console.log('  Password: password123');
    console.log('─────────────────────────────────────');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
}

seedDatabase();
