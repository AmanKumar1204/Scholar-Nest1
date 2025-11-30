import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectToDatabase from '@/app/lib/mongodb';
import User from '@/app/models/User';

export async function POST(request: Request) {
  try {
    await connectToDatabase();

    // Check if users already exist
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      return NextResponse.json({ 
        message: `Database already has ${existingUsers} users. Skipping seed.`,
        skipped: true
      });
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
    
    return NextResponse.json({
      message: `Successfully created ${result.length} test users`,
      users: result.map(user => ({
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        userType: user.userType,
      })),
      credentials: {
        student: {
          mobile: '8700802686',
          email: 'student@test.com',
          password: 'password123',
        },
        landlord: {
          mobile: '9876543210',
          email: 'landlord@test.com',
          password: 'password123',
        },
        builder: {
          mobile: '9123456789',
          email: 'builder@test.com',
          password: 'password123',
        },
      }
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: 'Failed to seed database', details: String(error) }, { status: 500 });
  }
}
