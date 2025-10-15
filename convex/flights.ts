import { query, internalMutation } from "./_generated/server";
import { v } from "convex/values";

// Internal mutations for database operations
export const createSearchRequest = internalMutation({
  args: {
    from: v.string(),
    to: v.string(),
    outboundDate: v.string(),
    inboundDate: v.optional(v.string()),
    adults: v.number(),
    children: v.number(),
    infants: v.number(),
    currency: v.string(),
    cabinClass: v.string(),
  },
  returns: v.id("searchRequests"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("searchRequests", {
      from: args.from,
      to: args.to,
      outboundDate: args.outboundDate,
      inboundDate: args.inboundDate,
      adults: args.adults,
      children: args.children,
      infants: args.infants,
      currency: args.currency,
      cabinClass: args.cabinClass,
      status: "pending",
    });
  },
});

export const storeFlightData = internalMutation({
  args: {
    searchRequestId: v.id("searchRequests"),
    flightData: v.object({
      bundles: v.array(v.object({
        uniqueId: v.string(),
        flightIds: v.array(v.string()),
      })),
      flights: v.array(v.object({
        uniqueId: v.string(),
        flightNumber: v.string(),
        departure: v.string(),
        arrival: v.string(),
        from: v.string(),
        to: v.string(),
      })),
      bookingOptions: v.array(v.object({
        uniqueId: v.string(),
        targetId: v.string(),
        agency: v.string(),
        price: v.string(),
        link: v.string(),
        currency: v.string(),
        extractedAt: v.string(),
      })),
    }),
  },
  handler: async (ctx, args) => {
    // Store the flight data
    for (const flight of args.flightData.flights) {
      await ctx.db.insert("flights", flight);
    }

    for (const bundle of args.flightData.bundles) {
      await ctx.db.insert("bundles", bundle);
    }

    for (const bookingOption of args.flightData.bookingOptions) {
      await ctx.db.insert("bookingOptions", bookingOption);
    }

    // Create search results record
    await ctx.db.insert("searchResults", {
      searchRequestId: args.searchRequestId,
      bundleIds: args.flightData.bundles.map(b => b.uniqueId),
      flightIds: args.flightData.flights.map(f => f.uniqueId),
      bookingOptionIds: args.flightData.bookingOptions.map(b => b.uniqueId),
      totalBundles: args.flightData.bundles.length,
      totalFlights: args.flightData.flights.length,
      totalBookingOptions: args.flightData.bookingOptions.length,
    });
  },
});

export const updateSearchRequestStatus = internalMutation({
  args: {
    searchRequestId: v.id("searchRequests"),
    status: v.union(v.literal("pending"), v.literal("completed"), v.literal("failed")),
    scrapedAt: v.optional(v.string()),
    error: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const updateData: any = { status: args.status };
    if (args.scrapedAt) updateData.scrapedAt = args.scrapedAt;
    if (args.error) updateData.error = args.error;
    
    await ctx.db.patch(args.searchRequestId, updateData);
  },
});

// Queries
export const getSearchRequest = query({
  args: { searchRequestId: v.id("searchRequests") },
  returns: v.union(
    v.object({
      _id: v.id("searchRequests"),
      _creationTime: v.number(),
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
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    return await ctx.db.get(args.searchRequestId);
  },
});

export const getFlightResults = query({
  args: { searchRequestId: v.id("searchRequests") },
  returns: v.object({
    searchRequest: v.union(
      v.object({
        _id: v.id("searchRequests"),
        _creationTime: v.number(),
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
      }),
      v.null()
    ),
    bundles: v.array(v.object({
      _id: v.id("bundles"),
      _creationTime: v.number(),
      uniqueId: v.string(),
      flightIds: v.array(v.string()),
    })),
    flights: v.array(v.object({
      _id: v.id("flights"),
      _creationTime: v.number(),
      uniqueId: v.string(),
      flightNumber: v.string(),
      departure: v.string(),
      arrival: v.string(),
      from: v.string(),
      to: v.string(),
    })),
    bookingOptions: v.array(v.object({
      _id: v.id("bookingOptions"),
      _creationTime: v.number(),
      uniqueId: v.string(),
      targetId: v.string(),
      agency: v.string(),
      price: v.string(),
      link: v.string(),
      currency: v.string(),
      extractedAt: v.string(),
    })),
  }),
  handler: async (ctx, args) => {
    const searchRequest = await ctx.db.get(args.searchRequestId);
    if (!searchRequest) {
      return {
        searchRequest: null,
        bundles: [],
        flights: [],
        bookingOptions: [],
      };
    }

    const searchResult = await ctx.db
      .query("searchResults")
      .withIndex("by_searchRequestId", (q) => q.eq("searchRequestId", args.searchRequestId))
      .unique();

    if (!searchResult) {
      return {
        searchRequest,
        bundles: [],
        flights: [],
        bookingOptions: [],
      };
    }

    // Get bundles with their flights
    const bundles = await Promise.all(
      searchResult.bundleIds.map(async (bundleId) => {
        return await ctx.db
          .query("bundles")
          .withIndex("by_uniqueId", (q) => q.eq("uniqueId", bundleId))
          .unique();
      })
    );

    // Get flights
    const flights = await Promise.all(
      searchResult.flightIds.map(async (flightId) => {
        return await ctx.db
          .query("flights")
          .withIndex("by_uniqueId", (q) => q.eq("uniqueId", flightId))
          .unique();
      })
    );

    // Get booking options
    const bookingOptions = await Promise.all(
      searchResult.bookingOptionIds.map(async (bookingOptionId) => {
        return await ctx.db
          .query("bookingOptions")
          .withIndex("by_uniqueId", (q) => q.eq("uniqueId", bookingOptionId))
          .unique();
      })
    );

    return {
      searchRequest,
      bundles: bundles.filter(Boolean) as any[],
      flights: flights.filter(Boolean) as any[],
      bookingOptions: bookingOptions.filter(Boolean) as any[],
    };
  },
}); 