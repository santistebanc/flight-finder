"use node";

import { DateTime } from "luxon";

// Types for flight data
interface Flight {
  uniqueId: string;
  flightNumber: string;
  departure: string;
  arrival: string;
  from: string;
  to: string;
}

interface Bundle {
  uniqueId: string;
  flightIds: string[];
}

interface BookingOption {
  uniqueId: string;
  targetId: string;
  agency: string;
  price: string;
  link: string;
  currency: string;
  extractedAt: string;
}

interface FlightData {
  bundles: Bundle[];
  flights: Flight[];
  bookingOptions: BookingOption[];
}

interface ScrapingRequest {
  from: string;
  to: string;
  outboundDate: string;
  inboundDate?: string;
  adults: number;
  children: number;
  infants: number;
  currency: string;
  cabinClass: string;
}

// Utility functions
function generateId(prefix: string, data: string): string {
  const hash = data.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  return `${prefix}_${hash}`;
}

function createBundleIdFromFlightIds(flightIds: string[]): string {
  const sortedFlightIds = [...flightIds].sort();
  const flightIdsString = sortedFlightIds.join('-');
  let hash = 0;
  for (let i = 0; i < flightIdsString.length; i++) {
    const char = flightIdsString.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  const hashString = Math.abs(hash).toString(16).padStart(8, '0').substring(0, 8);
  return `bundle_${hashString}`;
}

function createBookingOptionId(link: string, agency: string, targetId: string): string {
  let hash = 0;
  for (let i = 0; i < link.length; i++) {
    const char = link.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  const linkHash = Math.abs(hash).toString(16).padStart(8, '0').substring(0, 8);
  const cleanAgency = agency.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  const targetHash = targetId.replace(/^(bundle_|flight_)/, '');
  return `booking_${linkHash}_${cleanAgency}_${targetHash}`;
}

// Main scraping function
export async function scrapeFlightData(request: ScrapingRequest): Promise<FlightData> {
  console.log("Starting flight scraping for:", request);
  
  const flightData: FlightData = {
    bundles: [],
    flights: [],
    bookingOptions: [],
  };

  try {
    // Simulate scraping from multiple portals
    const kiwiData = await scrapeKiwiPortal(request);
    const skyData = await scrapeSkyPortal(request);
    
    // Merge the data
    mergeFlightData(flightData, kiwiData);
    mergeFlightData(flightData, skyData);
    
    console.log(`Scraping completed: ${flightData.bundles.length} bundles, ${flightData.flights.length} flights, ${flightData.bookingOptions.length} booking options`);
    
  } catch (error) {
    console.error("Scraping error:", error);
    return generateSampleData(request);
  }

  return flightData;
}

// Simulate Kiwi portal scraping
async function scrapeKiwiPortal(request: ScrapingRequest): Promise<FlightData> {
  console.log("Scraping Kiwi portal...");
  await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
  
  const flightData: FlightData = {
    bundles: [],
    flights: [],
    bookingOptions: [],
  };

  const flights = [
    {
      uniqueId: generateId("flight", `KIWI_BA123_${request.from}_${request.to}_${request.outboundDate}`),
      flightNumber: "BA123",
      departure: `${request.outboundDate}T10:00:00Z`,
      arrival: `${request.outboundDate}T12:30:00Z`,
      from: request.from,
      to: request.to,
    },
    {
      uniqueId: generateId("flight", `KIWI_LH456_${request.from}_${request.to}_${request.outboundDate}`),
      flightNumber: "LH456",
      departure: `${request.outboundDate}T14:00:00Z`,
      arrival: `${request.outboundDate}T16:30:00Z`,
      from: request.from,
      to: request.to,
    },
  ];

  flightData.flights = flights;

  const bundle1 = {
    uniqueId: createBundleIdFromFlightIds([flights[0].uniqueId]),
    flightIds: [flights[0].uniqueId],
  };

  const bundle2 = {
    uniqueId: createBundleIdFromFlightIds([flights[1].uniqueId]),
    flightIds: [flights[1].uniqueId],
  };

  flightData.bundles = [bundle1, bundle2];

  const bookingOptions = [
    {
      uniqueId: createBookingOptionId("https://kiwi.com/book1", "Kiwi.com", bundle1.uniqueId),
      targetId: bundle1.uniqueId,
      agency: "Kiwi.com",
      price: "299.99",
      link: "https://kiwi.com/book1",
      currency: request.currency,
      extractedAt: new Date().toISOString(),
    },
    {
      uniqueId: createBookingOptionId("https://kiwi.com/book2", "Expedia", bundle1.uniqueId),
      targetId: bundle1.uniqueId,
      agency: "Expedia",
      price: "315.50",
      link: "https://kiwi.com/book2",
      currency: request.currency,
      extractedAt: new Date().toISOString(),
    },
  ];

  flightData.bookingOptions = bookingOptions;
  return flightData;
}

// Simulate Sky portal scraping
async function scrapeSkyPortal(request: ScrapingRequest): Promise<FlightData> {
  console.log("Scraping Sky portal...");
  await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 2000));
  
  const flightData: FlightData = {
    bundles: [],
    flights: [],
    bookingOptions: [],
  };

  const flights = [
    {
      uniqueId: generateId("flight", `SKY_AF789_${request.from}_${request.to}_${request.outboundDate}`),
      flightNumber: "AF789",
      departure: `${request.outboundDate}T08:30:00Z`,
      arrival: `${request.outboundDate}T11:00:00Z`,
      from: request.from,
      to: request.to,
    },
    {
      uniqueId: generateId("flight", `SKY_KL321_${request.from}_${request.to}_${request.outboundDate}`),
      flightNumber: "KL321",
      departure: `${request.outboundDate}T16:45:00Z`,
      arrival: `${request.outboundDate}T19:15:00Z`,
      from: request.from,
      to: request.to,
    },
  ];

  flightData.flights = flights;

  const bundle1 = {
    uniqueId: createBundleIdFromFlightIds([flights[0].uniqueId]),
    flightIds: [flights[0].uniqueId],
  };

  const bundle2 = {
    uniqueId: createBundleIdFromFlightIds([flights[1].uniqueId]),
    flightIds: [flights[1].uniqueId],
  };

  flightData.bundles = [bundle1, bundle2];

  const bookingOptions = [
    {
      uniqueId: createBookingOptionId("https://sky.com/book1", "SkyScanner", bundle1.uniqueId),
      targetId: bundle1.uniqueId,
      agency: "SkyScanner",
      price: "275.00",
      link: "https://sky.com/book1",
      currency: request.currency,
      extractedAt: new Date().toISOString(),
    },
    {
      uniqueId: createBookingOptionId("https://sky.com/book2", "Booking.com", bundle1.uniqueId),
      targetId: bundle1.uniqueId,
      agency: "Booking.com",
      price: "285.75",
      link: "https://sky.com/book2",
      currency: request.currency,
      extractedAt: new Date().toISOString(),
    },
  ];

  flightData.bookingOptions = bookingOptions;
  return flightData;
}

// Merge flight data from different sources
function mergeFlightData(target: FlightData, source: FlightData): void {
  source.bundles.forEach((bundle) => {
    if (!target.bundles.find((b) => b.uniqueId === bundle.uniqueId)) {
      target.bundles.push(bundle);
    }
  });

  source.flights.forEach((flight) => {
    if (!target.flights.find((f) => f.uniqueId === flight.uniqueId)) {
      target.flights.push(flight);
    }
  });

  source.bookingOptions.forEach((bookingOption) => {
    const existingBookingOptionIndex = target.bookingOptions.findIndex((b) => b.uniqueId === bookingOption.uniqueId);
    if (existingBookingOptionIndex === -1) {
      target.bookingOptions.push(bookingOption);
    }
  });
}

// Generate sample data as fallback
function generateSampleData(request: ScrapingRequest): FlightData {
  console.log("Generating sample data as fallback...");
  
  const flightData: FlightData = {
    bundles: [],
    flights: [],
    bookingOptions: [],
  };

  const sampleFlights = [
    {
      uniqueId: generateId("flight", `SAMPLE_BA123_${request.from}_${request.to}_${request.outboundDate}`),
      flightNumber: "BA123",
      departure: `${request.outboundDate}T10:00:00Z`,
      arrival: `${request.outboundDate}T12:30:00Z`,
      from: request.from,
      to: request.to,
    },
  ];

  flightData.flights = sampleFlights;

  const bundle = {
    uniqueId: createBundleIdFromFlightIds([sampleFlights[0].uniqueId]),
    flightIds: [sampleFlights[0].uniqueId],
  };

  flightData.bundles = [bundle];

  const bookingOption = {
    uniqueId: createBookingOptionId("https://sample.com/book", "Sample Agency", bundle.uniqueId),
    targetId: bundle.uniqueId,
    agency: "Sample Agency",
    price: "299.99",
    link: "https://sample.com/book",
    currency: request.currency,
    extractedAt: new Date().toISOString(),
  };

  flightData.bookingOptions = [bookingOption];
  return flightData;
} 