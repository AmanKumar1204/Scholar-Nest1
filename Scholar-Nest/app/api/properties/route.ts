import { NextResponse } from 'next/server';
import connectToDatabase from '../../lib/mongodb';
import Property from '../../models/Property';

// GET - Fetch all properties
export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const city = searchParams.get('city');
    const propertyType = searchParams.get('type');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');

    // Build query
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: any = { isAvailable: true };
    
    if (city) query.city = new RegExp(city, 'i');
    if (propertyType) query.propertyType = propertyType;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseInt(minPrice);
      if (maxPrice) query.price.$lte = parseInt(maxPrice);
    }

    const properties = await Property.find(query)
      .sort({ createdAt: -1 })
      .limit(50);

    return NextResponse.json({ 
      success: true,
      properties,
      count: properties.length 
    });
  } catch (error) {
    console.error('Error fetching properties:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to fetch properties' 
    }, { status: 500 });
  }
}

// POST - Create new property
export async function POST(request: Request) {
  try {
    await connectToDatabase();

    const data = await request.json();

    // Validate required fields
    const requiredFields = [
      'title', 'description', 'propertyType', 'price', 
      'bedrooms', 'bathrooms', 'address', 'city', 
      'state', 'pincode', 'landlordId', 'landlordName', 'landlordEmail'
    ];

    for (const field of requiredFields) {
      if (!data[field]) {
        return NextResponse.json({ 
          success: false,
          error: `Missing required field: ${field}` 
        }, { status: 400 });
      }
    }

    // Validate property type
    const validPropertyTypes = ['Shared Room', 'Single Room', 'Apartment', 'PG', 'Hostel', 'Flat'];
    if (!validPropertyTypes.includes(data.propertyType)) {
      return NextResponse.json({ 
        success: false,
        error: 'Invalid property type' 
      }, { status: 400 });
    }

    // Validate price
    if (data.price < 0) {
      return NextResponse.json({ 
        success: false,
        error: 'Price must be a positive number' 
      }, { status: 400 });
    }

    // Create property
    const property = await Property.create({
      title: data.title,
      description: data.description,
      propertyType: data.propertyType,
      price: data.price,
      bedrooms: data.bedrooms,
      bathrooms: data.bathrooms,
      area: data.area,
      address: data.address,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      nearbyCollege: data.nearbyCollege,
      coordinates: data.coordinates,
      amenities: data.amenities || [],
      images: data.images || [],
      mainImage: data.mainImage,
      landlordId: data.landlordId,
      landlordName: data.landlordName,
      landlordEmail: data.landlordEmail,
      landlordPhone: data.landlordPhone,
      furnishingStatus: data.furnishingStatus || 'Unfurnished',
      preferredTenants: data.preferredTenants || 'Any',
      securityDeposit: data.securityDeposit,
      maintenanceCharges: data.maintenanceCharges,
      availableFrom: data.availableFrom,
    });

    return NextResponse.json({ 
      success: true,
      message: 'Property created successfully',
      property: {
        id: property._id,
        title: property.title,
        propertyType: property.propertyType,
        price: property.price,
        city: property.city,
      }
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating property:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to create property' 
    }, { status: 500 });
  }
}
