import { useState } from 'react';
import { SecurityLog } from './UploadZone';

interface GeoMapProps {
  securityLogs: SecurityLog[];
}
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MapPin, AlertTriangle } from 'lucide-react';

const GeoMap = ({ securityLogs }: GeoMapProps) => {
  const [googleApiKey, setGoogleApiKey] = useState(import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '');
  const [isMapReady, setIsMapReady] = useState(!!import.meta.env.VITE_GOOGLE_MAPS_API_KEY);
  const [selectedThreat, setSelectedThreat] = useState<number | null>(null);

  // Sample threat locations
  const threatLocations = [
    { lng: -74.006, lat: 40.7128, city: 'New York', severity: 'critical', count: 12 },
    { lng: -118.2437, lat: 34.0522, city: 'Los Angeles', severity: 'high', count: 8 },
    { lng: -87.6298, lat: 41.8781, city: 'Chicago', severity: 'critical', count: 15 },
    { lng: -95.3698, lat: 29.7604, city: 'Houston', severity: 'medium', count: 5 },
    { lng: 0.1278, lat: 51.5074, city: 'London', severity: 'high', count: 9 },
    { lng: 139.6917, lat: 35.6762, city: 'Tokyo', severity: 'medium', count: 4 },
    { lng: 2.3522, lat: 48.8566, city: 'Paris', severity: 'high', count: 7 },
  ];

  const mapContainerStyle = {
    width: '100%',
    height: '500px',
  };

  const center = {
    lat: 20,
    lng: 0,
  };

  const mapOptions = {
    styles: [
      { elementType: "geometry", stylers: [{ color: "#1a1a1a" }] },
      { elementType: "labels.text.stroke", stylers: [{ color: "#1a1a1a" }] },
      { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
      {
        featureType: "administrative.locality",
        elementType: "labels.text.fill",
        stylers: [{ color: "#d59563" }],
      },
      {
        featureType: "poi",
        elementType: "labels.text.fill",
        stylers: [{ color: "#d59563" }],
      },
      {
        featureType: "poi.park",
        elementType: "geometry",
        stylers: [{ color: "#263c3f" }],
      },
      {
        featureType: "poi.park",
        elementType: "labels.text.fill",
        stylers: [{ color: "#6b9a76" }],
      },
      {
        featureType: "road",
        elementType: "geometry",
        stylers: [{ color: "#38414e" }],
      },
      {
        featureType: "road",
        elementType: "geometry.stroke",
        stylers: [{ color: "#212a37" }],
      },
      {
        featureType: "road",
        elementType: "labels.text.fill",
        stylers: [{ color: "#9ca5b3" }],
      },
      {
        featureType: "road.highway",
        elementType: "geometry",
        stylers: [{ color: "#746855" }],
      },
      {
        featureType: "road.highway",
        elementType: "geometry.stroke",
        stylers: [{ color: "#1f2835" }],
      },
      {
        featureType: "road.highway",
        elementType: "labels.text.fill",
        stylers: [{ color: "#f3d19c" }],
      },
      {
        featureType: "transit",
        elementType: "geometry",
        stylers: [{ color: "#2f3948" }],
      },
      {
        featureType: "transit.station",
        elementType: "labels.text.fill",
        stylers: [{ color: "#d59563" }],
      },
      {
        featureType: "water",
        elementType: "geometry",
        stylers: [{ color: "#17263c" }],
      },
      {
        featureType: "water",
        elementType: "labels.text.fill",
        stylers: [{ color: "#515c6d" }],
      },
      {
        featureType: "water",
        elementType: "labels.text.stroke",
        stylers: [{ color: "#17263c" }],
      },
    ],
    disableDefaultUI: false,
    zoomControl: true,
    mapTypeControl: false,
    streetViewControl: false,
  };

  const getMarkerIcon = (severity: string, count: number) => {
    const color = 
      severity === 'critical' ? '#ef4444' :
      severity === 'high' ? '#f59e0b' :
      '#10b981';
    
    const size = 20 + count * 2;
    
    // Create SVG marker icon
    const svgMarker = {
      url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
          <circle cx="${size/2}" cy="${size/2}" r="${size/2 - 2}" 
            fill="${color}" 
            stroke="white" 
            stroke-width="2" 
            opacity="0.8"
            filter="drop-shadow(0 0 4px ${color})" />
        </svg>
      `)}`,
      scaledSize: new google.maps.Size(size, size),
      anchor: new google.maps.Point(size/2, size/2),
    };
    
    return svgMarker;
  };

  if (!googleApiKey) {
    return (
      <Card className="bg-card/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            Global Threat Map
          </CardTitle>
          <CardDescription>
            Enter your Google Maps API key to visualize threat locations globally
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="Enter Google Maps API key..."
              value={googleApiKey}
              onChange={(e) => setGoogleApiKey(e.target.value)}
              className="flex-1"
            />
            <Button onClick={() => setIsMapReady(true)}>
              Load Map
            </Button>
          </div>
          <div className="text-sm text-muted-foreground space-y-2">
            <p className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 mt-0.5 text-warning" />
              Get your API key at <a href="https://console.cloud.google.com/google/maps-apis" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Google Cloud Console</a>
            </p>
            <p className="text-xs">
              Enable Maps JavaScript API and restrict your key by HTTP referrer for security
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary" />
          Global Threat Map
        </CardTitle>
        <CardDescription>
          Real-time geographical distribution of detected threats
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg overflow-hidden border border-border">
          <LoadScript googleMapsApiKey={googleApiKey}>
            <GoogleMap
              mapContainerStyle={mapContainerStyle}
              center={center}
              zoom={2}
              options={mapOptions}
              onLoad={() => console.log('Map loaded successfully')}
            >
              {window.google && threatLocations.map((location, index) => (
                <Marker
                  key={index}
                  position={{ lat: location.lat, lng: location.lng }}
                  icon={getMarkerIcon(location.severity, location.count)}
                  onClick={() => setSelectedThreat(index)}
                />
              ))}
              
              {selectedThreat !== null && (
                <InfoWindow
                  position={{
                    lat: threatLocations[selectedThreat].lat,
                    lng: threatLocations[selectedThreat].lng,
                  }}
                  onCloseClick={() => setSelectedThreat(null)}
                >
                  <div className="p-2">
                    <h3 className="font-semibold text-foreground">
                      {threatLocations[selectedThreat].city}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Severity: <span className="capitalize">{threatLocations[selectedThreat].severity}</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Threats: {threatLocations[selectedThreat].count}
                    </p>
                  </div>
                </InfoWindow>
              )}
            </GoogleMap>
          </LoadScript>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-critical" />
            <span className="text-muted-foreground">Critical Threats</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-warning" />
            <span className="text-muted-foreground">High Threats</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-safe" />
            <span className="text-muted-foreground">Medium Threats</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default GeoMap;
