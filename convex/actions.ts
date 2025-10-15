"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { scrapeFlightData as scrapeFlightDataFromModule } from "./scraping";

// Main search action
export const searchFlights = action({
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
  handler: async (
    ctx: import("./_generated/server").ActionCtx,
    args: {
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
  ): Promise<import("./_generated/dataModel").Id<"searchRequests">> => {
    // Create search request
    const searchRequestId = await ctx.runMutation(internal.flights.createSearchRequest, {
      from: args.from,
      to: args.to,
      outboundDate: args.outboundDate,
      inboundDate: args.inboundDate,
      adults: args.adults,
      children: args.children,
      infants: args.infants,
      currency: args.currency,
      cabinClass: args.cabinClass,
    });

    try {
      // Use the actual scraping logic
      const flightData = await scrapeFlightDataFromModule({
        from: args.from,
        to: args.to,
        outboundDate: args.outboundDate,
        inboundDate: args.inboundDate,
        adults: args.adults,
        children: args.children,
        infants: args.infants,
        currency: args.currency,
        cabinClass: args.cabinClass,
      });

      // Store the flight data using internal mutations
      await ctx.runMutation(internal.flights.storeFlightData, {
        searchRequestId,
        flightData,
      });

      // Update status to completed
      await ctx.runMutation(internal.flights.updateSearchRequestStatus, {
        searchRequestId,
        status: "completed",
        scrapedAt: new Date().toISOString(),
      });

    } catch (error) {
      // Update status to failed
      await ctx.runMutation(internal.flights.updateSearchRequestStatus, {
        searchRequestId,
        status: "failed",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }

    return searchRequestId;
  },
}); 