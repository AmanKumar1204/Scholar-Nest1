import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectToDatabase from '../../../lib/mongodb';
import User from '../../../models/User';

export async function POST(request: Request) {
  try {
    await connectToDatabase();

    const { email, password, mobile, loginMethod, userType } = await request.json();

    // Handle mobile login
    if (loginMethod === 'mobile') {
      if (!mobile) {
        return NextResponse.json({ error: 'Mobile number is required' }, { status: 400 });
      }

      // Validate mobile number format (10 digits)
      const mobileRegex = /^[0-9]{10}$/;
      if (!mobileRegex.test(mobile)) {
        return NextResponse.json({ error: 'Invalid mobile number format' }, { status: 400 });
      }

      // Find user by mobile
      const user = await User.findOne({ mobile });
      if (!user) {
        return NextResponse.json({ error: 'Mobile number not registered. Please sign up first.' }, { status: 401 });
      }

      // For mobile login, we'll send OTP in production
      // For now, we'll just authenticate the user
      return NextResponse.json({
        success: true,
        user: { 
          id: user._id, 
          name: user.name, 
          email: user.email,
          mobile: user.mobile,
          userType: user.userType || 'student'
        },
        token: 'mock-jwt-token' // Replace with actual JWT in production
      });
    }

    // Handle email/password login
    if (loginMethod === 'email') {
      if (!email || !password) {
        return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
      }

      // Find user by email
      const user = await User.findOne({ email });
      if (!user) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }

      return NextResponse.json({
        success: true,
        user: { 
          id: user._id, 
          name: user.name, 
          email: user.email,
          mobile: user.mobile,
          userType: user.userType || 'student'
        },
        token: 'mock-jwt-token' // Replace with actual JWT in production
      });
    }

    // Default: if no login method specified, try email/password
    if (!email || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email,
        userType: user.userType || 'student'
      },
      token: 'mock-jwt-token' // Keep mock token for now
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
