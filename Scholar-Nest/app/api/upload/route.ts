import { NextResponse } from 'next/server';
import cloudinary from '@/lib/cloudinary';
import { isCloudinaryConfigured } from '@/lib/cloudinary-mock';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Check if Cloudinary is configured
    const isConfigured = isCloudinaryConfigured();

    if (!isConfigured) {
      // Mock mode - return demo URL
      console.log('⚠️ Cloudinary not configured. Using mock mode.');
      
      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return NextResponse.json({
        success: true,
        url: `https://res.cloudinary.com/demo/image/upload/v1/mock-${Date.now()}-${file.name}`,
        publicId: `mock-${Date.now()}`,
        mock: true,
        message: 'Mock upload - Configure Cloudinary for real uploads',
      });
    }

    // Real Cloudinary upload
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder: 'scholar-nest/properties',
          resource_type: 'image',
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(buffer);
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const uploadResult = result as any;

    return NextResponse.json({
      success: true,
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      mock: false,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload image' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { publicId } = await request.json();

    if (!publicId) {
      return NextResponse.json(
        { error: 'No public ID provided' },
        { status: 400 }
      );
    }

    // Check if Cloudinary is configured
    const isConfigured = isCloudinaryConfigured();

    if (!isConfigured) {
      // Mock mode
      console.log('⚠️ Cloudinary not configured. Mock delete:', publicId);
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return NextResponse.json({
        success: true,
        message: 'Mock delete successful',
        mock: true,
      });
    }

    // Real Cloudinary delete
    await cloudinary.uploader.destroy(publicId);

    return NextResponse.json({
      success: true,
      message: 'Image deleted successfully',
      mock: false,
    });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json(
      { error: 'Failed to delete image' },
      { status: 500 }
    );
  }
}
