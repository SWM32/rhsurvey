import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  GoogleMap,
  useJsApiLoader,
  Marker,
  StandaloneSearchBox,
} from "@react-google-maps/api";

// Define the shape of our coordinate object
export interface LocationCoordinate {
  lat: number;
  lng: number;
}

// Define the props for the component
interface LocationPickerProps {
  onLocationSelect: (location: LocationCoordinate) => void;
}

// The libraries array must be explicitly typed and declared outside the component
// to prevent the useJsApiLoader hook from continuously re-rendering.
type Library = "places";
const libraries: Library[] = ["places"];
const apiKey: string = import.meta.env.VITE_MAP_API_KEY;

const mapContainerStyle = { width: "100%", height: "400px" };
// Centered on Colombo Metropolitan Area
const defaultCenter: LocationCoordinate = { lat: 6.9271, lng: 79.8612 };

const LocationPicker: React.FC<LocationPickerProps> = ({
  onLocationSelect,
}) => {
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: apiKey, // Replace with your actual key
    libraries: libraries,
  });

  const [markerPosition, setMarkerPosition] =
    useState<LocationCoordinate>(defaultCenter);

  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Use proper Google Maps types for the refs
  const searchBoxRef = useRef<google.maps.places.SearchBox | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);

  const onMapLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
  }, []);

  const onPlacesChanged = () => {
    const places = searchBoxRef.current?.getPlaces();

    // Check if places exist and have geometry to avoid undefined errors
    if (places && places.length > 0 && places[0].geometry?.location) {
      const location = places[0].geometry.location;
      const newPos: LocationCoordinate = {
        lat: location.lat(),
        lng: location.lng(),
      };

      setMarkerPosition(newPos);
      mapRef.current?.panTo(newPos);
      onLocationSelect(newPos);
    }
  };

  const onMarkerDragEnd = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const newPos: LocationCoordinate = {
        lat: e.latLng.lat(),
        lng: e.latLng.lng(),
      };
      setMarkerPosition(newPos);
      onLocationSelect(newPos);
    }
  };

  const onMapClick = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const newPos: LocationCoordinate = {
        lat: e.latLng.lat(),
        lng: e.latLng.lng(),
      };
      setMarkerPosition(newPos);
      onLocationSelect(newPos);
    }
  };

  if (!isLoaded) return <div>Loading Map...</div>;

  return (
    <div style={{ position: "relative" }}>
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={markerPosition}
        zoom={13}
        onLoad={onMapLoad}
        onClick={onMapClick}
      >
        <StandaloneSearchBox
          onLoad={(ref) => (searchBoxRef.current = ref)}
          onPlacesChanged={onPlacesChanged}
        >
          <input
            type="text"
            placeholder={
              isMobile ? "Search" : "Search nearest junction or neighborhood..."
            }
            style={{
              boxSizing: `border-box`,
              border: `1px solid transparent`,
              backgroundColor: `white`,
              width: isMobile ? `200px` : `290px`,
              height: `32px`,
              padding: `0 12px`,
              borderRadius: `3px`,
              boxShadow: `0 2px 6px rgba(0, 0, 0, 0.3)`,
              fontSize: `14px`,
              outline: `none`,
              textOverflow: `ellipsis`,
              position: "absolute",
              left: "50%",
              transform: "translateX(-50%)",
              top: isMobile ? "60px" : "10px",
            }}
          />
        </StandaloneSearchBox>

        <Marker
          position={markerPosition}
          draggable={true}
          onDragEnd={onMarkerDragEnd}
        />
      </GoogleMap>
    </div>
  );
};

export default LocationPicker;
