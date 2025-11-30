import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectToDatabase from '../../../lib/mongodb';
import User from '../../../models/User';

export async function POST(request: Request) {
  try {
    console.log('Signup API: Starting signup process...');
    
    // Connect to database
    await connectToDatabase();
    console.log('Signup API: Database connected successfully');

    const { name, email, password, mobile, userType } = await request.json();
    console.log('Signup API: Received data:', { name, email, mobile, userType });

    // Validate required fields
    if (!name || !email || !password) {
      console.error('Signup API: Missing required fields');
      return NextResponse.json({ error: 'Missing required fields: name, email, and password are required' }, { status: 400 });
    }

    // Validate mobile field
    if (!mobile) {
      console.error('Signup API: Missing mobile field');
      return NextResponse.json({ error: 'Mobile number is required' }, { status: 400 });
    }

    // Validate userType - strictly enforce valid values
    const validUserTypes = ['student', 'landlord'];
    if (!userType || !validUserTypes.includes(userType)) {
      console.error('Signup API: Invalid userType:', userType);
      return NextResponse.json({ 
        error: `Invalid user type. Must be one of: ${validUserTypes.join(', ')}` 
      }, { status: 400 });
    }
    console.log('Signup API: User type validated:', userType);

    // Check if user already exists by email
    const existingUserByEmail = await User.findOne({ email });
    if (existingUserByEmail) {
      console.error('Signup API: User with this email already exists');
      return NextResponse.json({ error: 'User with this email already exists' }, { status: 400 });
    }

    // Check if user already exists by mobile
    const existingUserByMobile = await User.findOne({ mobile });
    if (existingUserByMobile) {
      console.error('Signup API: User with this mobile number already exists');
      return NextResponse.json({ error: 'User with this mobile number already exists' }, { status: 400 });
    }

    // Hash password
    console.log('Signup API: Hashing password...');
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user with all fields
    console.log('Signup API: Creating user in database...');
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      mobile,
      userType: userType,
      provider: 'credentials',
    });

    console.log('Signup API: User created successfully:', user._id);

    return NextResponse.json({
      success: true,
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email,
        mobile: user.mobile,
        userType: user.userType 
      },
      token: 'mock-jwt-token' // Keep mock token for now
    });
  } catch (error) {
    console.error('Signup API: Error occurred:', error);
    
    // Handle mongoose validation errors
    if (error instanceof Error && error.name === 'ValidationError') {
      return NextResponse.json({ 
        error: 'Validation error: ' + error.message 
      }, { status: 400 });
    }
    
    // Handle duplicate key errors
    if (error instanceof Error && 'code' in error && error.code === 11000) {
      return NextResponse.json({ 
        error: 'User with this email or mobile already exists' 
      }, { status: 400 });
    }
    
    return NextResponse.json({ 
      error: 'Internal Server Error: ' + (error instanceof Error ? error.message : 'Unknown error')
    }, { status: 500 });
  }
}
