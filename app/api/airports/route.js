
import { NextResponse } from 'next/server';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const iata = searchParams.get('iata');

    if (!iata) {
        return NextResponse.json({ error: 'IATA code is required' }, { status: 400 });
    }

    const apiKey = process.env.AVIATION_STACK_API_KEY;
    const url = `http://api.aviationstack.com/v1/airports?access_key=${apiKey}&iata_code=${iata}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error('Airport API error:', error);
        return NextResponse.json({ error: 'Failed to fetch airport data' }, { status: 500 });
    }
}
