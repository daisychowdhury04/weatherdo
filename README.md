# WeatherDo

A weather and todo management application built with Next.js, Prisma, and Meteostat API.

## Setup

### Prerequisites
- Node.js 18+
- MongoDB database
- RapidAPI account for Meteostat API

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```

4. Configure your environment variables in `.env.local`:
   ```
   DATABASE_URL="your_mongodb_connection_string"
   RAPIDAPI_KEY="your_rapidapi_key_here"
   RAPIDAPI_HOST="meteostat.p.rapidapi.com"
   NEXTAUTH_SECRET="your_nextauth_secret"
   NEXTAUTH_URL="http://localhost:3000"
   ```

### Meteostat API Setup

1. Sign up for a [RapidAPI account](https://rapidapi.com/)
2. Subscribe to the [Meteostat API](https://rapidapi.com/meteostat/api/meteostat/)
3. Copy your API key from the RapidAPI dashboard
4. Add the API key to your `.env.local` file

The free plan provides 500 requests per month.

### Database Setup

```bash
# Generate Prisma client
npm run prisma:generate

# Push database schema
npm run prisma:push
```

Or with PowerShell:
```powershell
$env:DATABASE_URL = "your_mongodb_connection_string"; npx prisma db push
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

- User authentication with NextAuth.js
- Todo management
- Weather information using Meteostat API
- Responsive dashboard interface
