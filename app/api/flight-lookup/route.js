
import { NextResponse } from 'next/server';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const flightIata = searchParams.get('flight_iata');

    if (!flightIata) {
        return NextResponse.json({ error: 'Flight number (IATA) is required' }, { status: 400 });
    }

    const accessKey = process.env.AVIATION_STACK_API_KEY;
    if (!accessKey) {
        return NextResponse.json({ error: 'Server configuration error: Missing API Key' }, { status: 500 });
    }

    try {
        const response = await fetch(`http://api.aviationstack.com/v1/flights?access_key=${accessKey}&flight_iata=${flightIata}`);

        if (!response.ok) {
            throw new Error(`Upstream API failed with status: ${response.status}`);
        }

        const data = await response.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error('Flight Lookup Error:', error);
        return NextResponse.json({ error: 'Failed to fetch flight data' }, { status: 500 });
    }
}
