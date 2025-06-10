import { MapContainer, TileLayer, Marker, Popup, useMap, GeoJSON, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Icon } from 'leaflet';
import { useEffect, useRef, useState } from 'react';
import type { GeocodingResult } from '../utils/geocoding';
import L from 'leaflet';

// Fix for default marker icon
const icon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const blueIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const redIcon = new Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  iconRetinaUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface MapViewProps {
  locations: GeocodingResult[];
  selectedLocation: GeocodingResult | null;
  setSelectedLocation: (loc: GeocodingResult | null) => void;
  showCounty: boolean;
  showCities: boolean;
  centerMapTrigger: number;
}

function FlyToLocation({ location }: { location: GeocodingResult | null }) {
  const map = useMap();
  useEffect(() => {
    if (location) {
      map.flyTo([location.lat, location.lng], 16, { duration: 1.2 });
    }
  }, [location, map]);
  return null;
}

const DEFAULT_CENTER: [number, number] = [29.2108, -81.0228];
const DEFAULT_ZOOM = 10;

function CenterMapEffect({ centerMapTrigger }: { centerMapTrigger: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(DEFAULT_CENTER, DEFAULT_ZOOM, { animate: true });
  }, [centerMapTrigger]);
  return null;
}

const MapView = ({ locations, selectedLocation, setSelectedLocation, showCounty, showCities, centerMapTrigger }: MapViewProps) => {
  const markerRefs = useRef<(L.Marker | null)[]>([]);
  const [countyBoundary, setCountyBoundary] = useState<any>(null);
  const [cityBoundaries, setCityBoundaries] = useState<any>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (showCounty) {
      fetch('/County_Boundary.geojson')
        .then(res => res.json())
        .then(data => setCountyBoundary(data));
    } else {
      setCountyBoundary(null);
    }
  }, [showCounty]);

  useEffect(() => {
    if (showCities) {
      fetch('/Cities.geojson')
        .then(res => res.json())
        .then(data => setCityBoundaries(data));
    } else {
      setCityBoundaries(null);
    }
  }, [showCities]);

  useEffect(() => {
    if (selectedLocation && markerRefs.current.length) {
      const idx = locations.findIndex(
        (loc) => loc.lat === selectedLocation.lat && loc.lng === selectedLocation.lng
      );
      if (idx !== -1 && markerRefs.current[idx]) {
        markerRefs.current[idx]?.openPopup();
      }
    }
  }, [selectedLocation, locations]);

  // Set mapRef when map is ready
  function SetMapRef() {
    useMapEvents({
      load: (e) => { mapRef.current = e.target; },
      add: (e) => { mapRef.current = e.target; }
    });
    return null;
  }

  return (
    <MapContainer
      center={DEFAULT_CENTER}
      zoom={DEFAULT_ZOOM}
      style={{ height: '100vh', width: '100%' }}
    >
      <SetMapRef />
      <CenterMapEffect centerMapTrigger={centerMapTrigger} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {showCounty && countyBoundary && (
        <GeoJSON data={countyBoundary} style={{ color: '#2a3958', weight: 2, fillOpacity: 0.05 }} />
      )}
      {showCities && cityBoundaries && (
        <GeoJSON data={cityBoundaries} style={{ color: '#007bff', weight: 1.5, fillOpacity: 0.07 }} />
      )}
      <FlyToLocation location={selectedLocation} />
      {locations.map((location, index) => (
        <Marker
          key={index}
          position={[location.lat, location.lng]}
          icon={location.type === 'overdose' ? redIcon : blueIcon}
          ref={(ref) => {
            markerRefs.current[index] = ref;
          }}
          eventHandlers={{
            click: () => setSelectedLocation(location),
          }}
        >
          <Popup>
            <div style={{fontWeight: 'bold'}}>{location.title}</div>
            <div>{location.address}</div>
            <div style={{color: location.type === 'overdose' ? '#c00' : '#007bff', fontWeight: 500, fontSize: '0.95em'}}>{location.type === 'overdose' ? 'Overdose' : 'Narcan'}</div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default MapView; 