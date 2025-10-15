import React, { useState } from 'react';
import { useAction, useMutation, useQuery } from 'convex/react';
import { api } from '../convex/_generated/api';
import { Id } from '../convex/_generated/dataModel';
import './App.css';

function App() {
  const [searchForm, setSearchForm] = useState({
    from: '',
    to: '',
    outboundDate: '',
    inboundDate: '',
    adults: 1,
    children: 0,
    infants: 0,
    currency: 'USD',
    cabinClass: 'Economy',
  });

  const [currentSearchId, setCurrentSearchId] = useState<Id<'searchRequests'> | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const searchFlights = useAction(api.actions.searchFlights);
  const searchRequest = useQuery(api.flights.getSearchRequest, 
    currentSearchId ? { searchRequestId: currentSearchId } : 'skip'
  );
  const flightResults = useQuery(api.flights.getFlightResults, 
    currentSearchId ? { searchRequestId: currentSearchId } : 'skip'
  );

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);

    try {
      const searchId = await searchFlights({
        from: searchForm.from,
        to: searchForm.to,
        outboundDate: searchForm.outboundDate,
        inboundDate: searchForm.inboundDate || undefined,
        adults: searchForm.adults,
        children: searchForm.children,
        infants: searchForm.infants,
        currency: searchForm.currency,
        cabinClass: searchForm.cabinClass,
      });
      setCurrentSearchId(searchId);
    } catch (error) {
      console.error('Search failed:', error);
      alert('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  const getBookingOptionsForBundle = (bundleId: string) => {
    if (!flightResults?.bookingOptions) return [];
    return flightResults.bookingOptions.filter(option => option.targetId === bundleId);
  };

  const getFlightsForBundle = (bundle: any) => {
    if (!flightResults?.flights) return [];
    return flightResults.flights.filter(flight => 
      bundle.flightIds.includes(flight.uniqueId)
    );
  };

  return (
    <div className="app">
      <header className="header">
        <h1>✈️ Flight Finder</h1>
        <p>Search for the best flight deals</p>
      </header>

      <main className="main">
        <div className="search-container">
          <form onSubmit={handleSearch} className="search-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="from">From</label>
                <input
                  type="text"
                  id="from"
                  value={searchForm.from}
                  onChange={(e) => setSearchForm({...searchForm, from: e.target.value})}
                  placeholder="Airport code (e.g., LAX)"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="to">To</label>
                <input
                  type="text"
                  id="to"
                  value={searchForm.to}
                  onChange={(e) => setSearchForm({...searchForm, to: e.target.value})}
                  placeholder="Airport code (e.g., JFK)"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="outboundDate">Outbound Date</label>
                <input
                  type="date"
                  id="outboundDate"
                  value={searchForm.outboundDate}
                  onChange={(e) => setSearchForm({...searchForm, outboundDate: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="inboundDate">Inbound Date (Optional)</label>
                <input
                  type="date"
                  id="inboundDate"
                  value={searchForm.inboundDate}
                  onChange={(e) => setSearchForm({...searchForm, inboundDate: e.target.value})}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="adults">Adults</label>
                <select
                  id="adults"
                  value={searchForm.adults}
                  onChange={(e) => setSearchForm({...searchForm, adults: parseInt(e.target.value)})}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                    <option key={num} value={num}>{num}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="children">Children</label>
                <select
                  id="children"
                  value={searchForm.children}
                  onChange={(e) => setSearchForm({...searchForm, children: parseInt(e.target.value)})}
                >
                  {[0, 1, 2, 3, 4, 5, 6].map(num => (
                    <option key={num} value={num}>{num}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="infants">Infants</label>
                <select
                  id="infants"
                  value={searchForm.infants}
                  onChange={(e) => setSearchForm({...searchForm, infants: parseInt(e.target.value)})}
                >
                  {[0, 1, 2, 3, 4].map(num => (
                    <option key={num} value={num}>{num}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="currency">Currency</label>
                <select
                  id="currency"
                  value={searchForm.currency}
                  onChange={(e) => setSearchForm({...searchForm, currency: e.target.value})}
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="CAD">CAD (C$)</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="cabinClass">Cabin Class</label>
                <select
                  id="cabinClass"
                  value={searchForm.cabinClass}
                  onChange={(e) => setSearchForm({...searchForm, cabinClass: e.target.value})}
                >
                  <option value="Economy">Economy</option>
                  <option value="PremiumEconomy">Premium Economy</option>
                  <option value="Business">Business</option>
                  <option value="First">First</option>
                </select>
              </div>
            </div>

            <button 
              type="submit" 
              className="search-button"
              disabled={isSearching}
            >
              {isSearching ? 'Searching...' : 'Search Flights'}
            </button>
          </form>
        </div>

        {searchRequest && (
          <div className="status-container">
            <div className={`status ${searchRequest.status}`}>
              <h3>Search Status: {searchRequest.status}</h3>
              {searchRequest.status === 'pending' && (
                <p>Searching for flights...</p>
              )}
              {searchRequest.status === 'completed' && (
                <p>Search completed at {formatDate(searchRequest.scrapedAt!)}</p>
              )}
              {searchRequest.status === 'failed' && (
                <p>Search failed: {searchRequest.error}</p>
              )}
            </div>
          </div>
        )}

        {flightResults && flightResults.bundles.length > 0 && (
          <div className="results-container">
            <h2>Flight Results</h2>
            <div className="results-summary">
              <p>Found {flightResults.bundles.length} flight bundles</p>
            </div>
            
            <div className="bundles-grid">
              {flightResults.bundles.map((bundle) => {
                const bundleFlights = getFlightsForBundle(bundle);
                const bundleBookingOptions = getBookingOptionsForBundle(bundle.uniqueId);
                
                return (
                  <div key={bundle._id} className="bundle-card">
                    <div className="bundle-header">
                      <h3>Flight Bundle</h3>
                      <div className="flight-count">
                        {bundleFlights.length} flight{bundleFlights.length !== 1 ? 's' : ''}
                      </div>
                    </div>

                    <div className="flights-list">
                      {bundleFlights.map((flight) => (
                        <div key={flight._id} className="flight-item">
                          <div className="flight-route">
                            <div className="flight-time">
                              <span className="time">{formatTime(flight.departure)}</span>
                              <span className="airport">{flight.from}</span>
                            </div>
                            <div className="flight-arrow">→</div>
                            <div className="flight-time">
                              <span className="time">{formatTime(flight.arrival)}</span>
                              <span className="airport">{flight.to}</span>
                            </div>
                          </div>
                          <div className="flight-details">
                            <span className="flight-number">{flight.flightNumber}</span>
                            <span className="flight-date">{formatDate(flight.departure)}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {bundleBookingOptions.length > 0 && (
                      <div className="booking-options">
                        <h4>Booking Options</h4>
                        <div className="booking-grid">
                          {bundleBookingOptions.map((option) => (
                            <div key={option._id} className="booking-option">
                              <div className="booking-agency">{option.agency}</div>
                              <div className="booking-price">
                                {option.currency} {option.price}
                              </div>
                              <a 
                                href={option.link} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="booking-link"
                              >
                                Book Now
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {flightResults && flightResults.bundles.length === 0 && searchRequest?.status === 'completed' && (
          <div className="no-results">
            <h3>No flights found</h3>
            <p>Try adjusting your search criteria or dates.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App; 