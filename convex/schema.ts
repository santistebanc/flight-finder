import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Flight entities
  flights: defineTable({
    uniqueId: v.string(),
    flightNumber: v.string(),
    departure: v.string(),
    arrival: v.string(),
    from: v.string(),
    to: v.string(),
  }).index("by_uniqueId", ["uniqueId"]),

  // Bundle entities (collections of flights)
  bundles: defineTable({
    uniqueId: v.string(),
    flightIds: v.array(v.string()),
  }).index("by_uniqueId", ["uniqueId"]),

  // Booking options for bundles
  bookingOptions: defineTable({
    uniqueId: v.string(),
    targetId: v.string(), // References bundle uniqueId
    agency: v.string(),
    price: v.string(),
    link: v.string(),
    currency: v.string(),
    extractedAt: v.string(),
  })
    .index("by_uniqueId", ["uniqueId"])
    .index("by_targetId", ["targetId"]),

  // Search requests and results
  searchRequests: defineTable({
    from: v.string(),
    to: v.string(),
    outboundDate: v.string(),
    inboundDate: v.optional(v.string()),
    adults: v.number(),
    children: v.number(),
    infants: v.number(),
    currency: v.string(),
    cabinClass: v.string(),
    status: v.union(v.literal("pending"), v.literal("completed"), v.literal("failed")),
    error: v.optional(v.string()),
    scrapedAt: v.optional(v.string()),
  })
    .index("by_status", ["status"]),

  // Search results linking requests to flight data
  searchResults: defineTable({
    searchRequestId: v.id("searchRequests"),
    bundleIds: v.array(v.string()),
    flightIds: v.array(v.string()),
    bookingOptionIds: v.array(v.string()),
    totalBundles: v.number(),
    totalFlights: v.number(),
    totalBookingOptions: v.number(),
  })
    .index("by_searchRequestId", ["searchRequestId"]),
}); 