import { NextResponse } from 'next/server';

const url = 'https://real-time-news-data.p.rapidapi.com/search?query=Football&limit=10&time_published=anytime&country=US&lang=en';

const options = {
  method: 'GET',
  headers: {
    'x-rapidapi-key': '9e410bf723msh7253d075120b6aep1f27e0jsn120b21a7a825',
    'x-rapidapi-host': 'real-time-news-data.p.rapidapi.com'
  }
};

export async function GET() {
  try {
    const response = await fetch(url, options);
    const result = await response.text();
    return NextResponse.json(JSON.parse(result));
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch news' }, { status: 500 });
  }
}
