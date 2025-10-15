# Flight Finder

A modern Convex app for searching flights with real-time scraping capabilities.

## Features

- 🛫 Flight search with origin, destination, and date selection
- 🔄 Real-time flight data scraping
- 💰 Multiple booking options with pricing
- 📱 Responsive design with modern UI
- ⚡ Real-time updates using Convex

## Tech Stack

- **Backend**: Convex (database, real-time functions, actions)
- **Frontend**: React + TypeScript + Vite
- **Styling**: CSS with modern design
- **Scraping**: Axios + Cheerio (simulated for demo)

## Project Structure

```
flight-finder/
├── convex/
│   ├── schema.ts          # Database schema
│   └── flights.ts         # Convex functions
├── src/
│   ├── App.tsx           # Main React component
│   ├── App.css           # Styles
│   ├── main.tsx          # React entry point
│   └── index.css         # Global styles
├── package.json
├── tsconfig.json
├── vite.config.ts
└── index.html
```

## Database Schema

The app uses the following Convex tables:

- **flights**: Individual flight information
- **bundles**: Collections of flights
- **bookingOptions**: Booking options for bundles
- **searchRequests**: Search requests and their status
- **searchResults**: Links between requests and flight data

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set up Convex

1. Create a new Convex project:
```bash
npx convex dev
```

2. Follow the prompts to create a new project or link to an existing one.

3. The Convex URL will be automatically added to your environment.

### 3. Start Development Server

```bash
npm run dev
```

This will start both the Convex backend and the Vite frontend.

### 4. Deploy (Optional)

```bash
npm run deploy
```

## Usage

1. **Search Form**: Fill in the flight search form with:
   - From: Airport code (e.g., LAX, JFK)
   - To: Airport code (e.g., SFO, ORD)
   - Outbound Date: Departure date
   - Inbound Date: Return date (optional)
   - Passengers: Adults, children, infants
   - Currency and cabin class

2. **Search**: Click "Search Flights" to trigger the scraping process

3. **Results**: View real-time flight bundles with:
   - Flight details (times, airports, flight numbers)
   - Booking options with prices
   - Direct booking links

## Scraping Integration

The current implementation includes a simulation of flight scraping. To integrate with the actual scraping logic from your `my-crawler` project:

1. Replace the `simulateFlightScraping` function in `convex/flights.ts`
2. Import and use the actual scraping functions from your crawler
3. Update the scraping logic to match your existing API structure

## API Functions

### Public Functions

- `searchFlights`: Initiates a flight search
- `getSearchRequest`: Gets search request status
- `getFlightResults`: Retrieves flight results

### Internal Functions

- `scrapeFlightData`: Handles the scraping action
- `updateSearchStatus`: Updates search status
- `storeFlightData`: Stores scraped flight data

## Environment Variables

Create a `.env.local` file with:

```
VITE_CONVEX_URL=your_convex_url_here
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

ISC License 