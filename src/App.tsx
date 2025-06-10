import { useState, useEffect } from 'react'
import MapView from './components/MapView'
import { geocodeAddresses } from './utils/geocoding'
import type { GeocodingResult } from './utils/geocoding'
import addresses from './addresses.json'
import './App.css'

interface AddressInput {
  title: string;
  address: string;
  type: string;
}

function App() {
  const [locations, setLocations] = useState<GeocodingResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<GeocodingResult | null>(null);
  const [showCounty, setShowCounty] = useState(true);
  const [showCities, setShowCities] = useState(true);
  const [showNarcan, setShowNarcan] = useState(true);
  const [showOverdose, setShowOverdose] = useState(true);
  const [centerMapTrigger, setCenterMapTrigger] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  // Detect mobile on mount and set sidebar open by default
  useEffect(() => {
    const isMobile = window.matchMedia('(max-width: 900px)').matches;
    setIsSidebarOpen(isMobile);
  }, []);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const loadAndGeocode = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const geocoded = await geocodeAddresses(addresses as AddressInput[]);
      setLocations(geocoded);
    } catch (err) {
      setError('Failed to geocode addresses.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAndGeocode();
  }, []);

  const handleAddressClick = (loc: GeocodingResult) => {
    setSelectedLocation(loc);
  };

  const handleCenterMap = () => {
    setCenterMapTrigger((t) => t + 1);
    setSelectedLocation(null);
  };

  // Filter locations by type and toggles
  const filteredLocations = locations.filter(loc =>
    (showNarcan && loc.type === 'narcan') || (showOverdose && loc.type === 'overdose')
  );

  return (
    <div className="App">
      <div className="app-container">
        <header className="main-header">
          <div className="header-inner">
            <div className="header-left">
              <span className="header-menu" onClick={() => setIsSidebarOpen(true)} style={{display: 'none'}} id="sidebar-hamburger">☰</span>
              <img src="/foundations_logo_white.png" alt="Foundations Logo" className="header-logo" />
              <span className="header-title">{windowWidth < 600 ? 'Narcan Locations' : 'Volusia County Narcan Vending Machines'}</span>
            </div>
            <div className="header-right">
              {/* Hamburger removed from here */}
            </div>
          </div>
        </header>
        <div className="main-content">
          <div className={`sidebar-overlay${isSidebarOpen ? ' open' : ''}`} onClick={() => setIsSidebarOpen(false)}></div>
          <aside className={`sidebar${isSidebarOpen ? ' open' : ''}`}>
            <button className="sidebar-close-btn" onClick={() => setIsSidebarOpen(false)}>&times;</button>
            <div className="toggle-group">
              <label>
                <input type="checkbox" checked={showCounty} onChange={e => setShowCounty(e.target.checked)} />
                Show County Boundary
              </label>
              <label>
                <input type="checkbox" checked={showCities} onChange={e => setShowCities(e.target.checked)} />
                Show City Boundaries
              </label>
              <label>
                <input type="checkbox" checked={showNarcan} onChange={e => setShowNarcan(e.target.checked)} />
                Show Narcan Locations
              </label>
              <label>
                <input type="checkbox" checked={showOverdose} onChange={e => setShowOverdose(e.target.checked)} />
                Show Overdose Locations
              </label>
            </div>
            <button className="center-btn" onClick={handleCenterMap}>
              Center Map
            </button>
            <div className="address-list">
              {filteredLocations.map((loc, idx) => (
                <div
                  key={idx}
                  className={`address-item${selectedLocation === loc ? ' selected' : ''}`}
                  onClick={() => handleAddressClick(loc)}
                >
                  <div className="address-title">{loc.title}</div>
                  <div className="address-desc">{loc.address}</div>
                  <div className="address-type" style={{ color: loc.type === 'overdose' ? '#c00' : '#007bff', fontWeight: 500, fontSize: '0.95em' }}>{loc.type === 'overdose' ? 'Overdose' : 'Narcan'}</div>
                </div>
              ))}
            </div>
            {error && <div className="error">{error}</div>}
          </aside>
          <div className="map-area">
            <MapView 
              locations={filteredLocations} 
              selectedLocation={selectedLocation} 
              setSelectedLocation={setSelectedLocation}
              showCounty={showCounty}
              showCities={showCities}
              centerMapTrigger={centerMapTrigger}
            />
          </div>
        </div>
        {isLoading && <div className="address-input loading-overlay">Loading addresses and plotting on map...</div>}
      </div>
    </div>
  )
}

export default App
