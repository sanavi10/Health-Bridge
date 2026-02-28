import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GoogleMap, InfoWindow, Marker, useLoadScript } from "@react-google-maps/api";
import { motion } from "framer-motion";

const LIBRARIES = ["places"];
const DEFAULT_CENTER = { lat: 20.5937, lng: 78.9629 };

const ICONS = {
  me: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
  high: "http://maps.google.com/mapfiles/ms/icons/green-dot.png",
  medium: "http://maps.google.com/mapfiles/ms/icons/yellow-dot.png",
  low: "http://maps.google.com/mapfiles/ms/icons/red-dot.png",
};

// Hardcoded facility pins (red / yellow / green) with availability info
const HARDCODED_FACILITIES = [
  {
    id: "hard-1",
    name: "City General Hospital",
    position: { lat: 19.9975, lng: 73.7898 },
    level: "high",
    doctors: 48,
    beds: 120,
    specialisation: "General, Cardiology, Emergency, ICU, Pediatrics",
  },
  {
    id: "hard-2",
    name: "Nashik Care Clinic",
    position: { lat: 19.992, lng: 73.785 },
    level: "medium",
    doctors: 12,
    beds: 35,
    specialisation: "General, Orthopedics, Diagnostics",
  },
  {
    id: "hard-3",
    name: "Community Health Centre",
    position: { lat: 19.988, lng: 73.798 },
    level: "low",
    doctors: 4,
    beds: 14,
    specialisation: "General, Outpatient",
  },
];

function haversineMeters(a, b) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLng / 2);
  const q =
    s1 * s1 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * s2 * s2;
  return 2 * R * Math.asin(Math.sqrt(q));
}

function formatDistance(meters) {
  if (meters == null) return "—";
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

function classifyAvailability(place) {
  // Google Places doesn't expose true hospital resources (beds, oxygen, etc.),
  // so we estimate "availability" using open status + review signals.
  const isOpen = place?.opening_hours?.open_now;
  const rating = place?.rating ?? 0;
  const reviews = place?.user_ratings_total ?? 0;

  if (isOpen === false) return { level: "low", label: "Limited (closed)" };
  if (rating >= 4.4 && reviews >= 100) return { level: "high", label: "High (estimated)" };
  if (rating >= 3.9) return { level: "medium", label: "Medium (estimated)" };
  return { level: "low", label: "Limited (estimated)" };
}

const FacilityFinder = () => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: apiKey || "",
    libraries: LIBRARIES,
  });

  const mapRef = useRef(null);
  const [myLocation, setMyLocation] = useState(null);
  const [geoError, setGeoError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [places, setPlaces] = useState([]);
  const [selected, setSelected] = useState(null);
  const [searchOrigin, setSearchOrigin] = useState(null);
  const [areaLabel, setAreaLabel] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const center = searchOrigin || myLocation || DEFAULT_CENTER;
  const mapZoom = searchOrigin || myLocation ? 13 : 5;

  const placesWithMeta = useMemo(() => {
    const origin = searchOrigin || myLocation;
    return places
      .map((p) => {
        const loc = p?.geometry?.location;
        const pos = loc
          ? { lat: loc.lat(), lng: loc.lng() }
          : null;
        const availability = classifyAvailability(p);
        const distance =
          origin && pos ? haversineMeters(origin, pos) : null;
        return {
          place: p,
          position: pos,
          availability,
          distance,
        };
      })
      .filter((x) => x.position)
      .sort((a, b) => (a.distance ?? 1e18) - (b.distance ?? 1e18));
  }, [places, myLocation, searchOrigin]);

  const requestLocation = useCallback(() => {
    setGeoError("");
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMyLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      (err) => {
        setGeoError(err?.message || "Unable to get your location.");
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  }, []);

  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  const mergeUniquePlaces = (existing, incoming) => {
    const seen = new Set(existing.map((p) => p.place_id));
    const out = [...existing];
    for (const p of incoming || []) {
      if (p?.place_id && !seen.has(p.place_id)) {
        seen.add(p.place_id);
        out.push(p);
      }
    }
    return out;
  };

  const searchNearby = useCallback(
    async (originOverride) => {
      if (!isLoaded) return;
      if (!mapRef.current) return;
      const baseLocation = originOverride || searchOrigin || myLocation;
      if (!baseLocation) return;

      setIsLoading(true);
      try {
        const svc = new window.google.maps.places.PlacesService(mapRef.current);

        const runSearch = (request) =>
          new Promise((resolve) => {
            svc.nearbySearch(request, (results, status) => {
              if (status === window.google.maps.places.PlacesServiceStatus.OK) {
                resolve(results || []);
              } else {
                resolve([]);
              }
            });
          });

        const base = {
          location: baseLocation,
          radius: 7000,
        };

        const [hospitals, doctors, pharmacies] = await Promise.all([
          runSearch({ ...base, type: "hospital" }),
          runSearch({ ...base, type: "doctor" }),
          runSearch({ ...base, type: "pharmacy" }),
        ]);

        setPlaces((prev) => {
          let merged = mergeUniquePlaces(prev, hospitals);
          merged = mergeUniquePlaces(merged, doctors);
          merged = mergeUniquePlaces(merged, pharmacies);
          return merged;
        });
      } finally {
        setIsLoading(false);
      }
    },
    [isLoaded, myLocation, searchOrigin]
  );

  useEffect(() => {
    searchNearby();
  }, [searchNearby]);

  const handleSearchNearMe = () => {
    if (!myLocation) return;
    setSearchOrigin(null);
    setAreaLabel("");
    setPlaces([]);
    if (mapRef.current) {
      mapRef.current.panTo(myLocation);
      mapRef.current.setZoom(13);
    }
    searchNearby(myLocation);
  };

  const handleSearchArea = async (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query || !isLoaded || !window.google || !mapRef.current) return;

    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address: query }, (results, status) => {
      if (status === "OK" && results && results[0]) {
        const loc = results[0].geometry.location;
        const origin = { lat: loc.lat(), lng: loc.lng() };
        setSearchOrigin(origin);
        setAreaLabel(results[0].formatted_address || query);
        setPlaces([]);
        if (mapRef.current) {
          mapRef.current.panTo(origin);
          mapRef.current.setZoom(14);
        }
        searchNearby(origin);
      }
    });
  };

  const openHardcodedInfo = (facility) =>
    setSelected({ facility, position: facility.position });
  const openPlaceInfo = (place, position, availability) =>
    setSelected({ place, position, availability });

  const subtitle = geoError
    ? geoError
    : isLoading
      ? searchOrigin || areaLabel
        ? "Searching facilities around selected area…"
        : "Searching nearby facilities…"
      : searchOrigin
        ? `Showing ${placesWithMeta.length} results around ${areaLabel || "selected area"} (~7km).`
        : myLocation
          ? `Showing ${placesWithMeta.length} nearby results (within ~7km).`
          : "Enable location or search an area to see nearby facilities.";

  return (
    <div>
      <section className="page-header">
        <span className="page-kicker">Live coverage</span>
        <h1 className="page-title">Google Maps live facility view</h1>
              <p className="page-subtitle">
          See your current location or search any area, then browse nearby hospitals,
          clinics, and medical centres. Pins are color-coded by estimated availability.
        </p>
      </section>

      <section className="map-layout">
        <motion.div
          className="map-shell"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          {!apiKey ? (
            <div className="map-empty">
              <h3 className="map-empty-title">Google Maps key required</h3>
              <p className="map-empty-copy">
                Create a file <code>frontend/.env.local</code> and add{" "}
                <code>VITE_GOOGLE_MAPS_API_KEY=YOUR_KEY_HERE</code>, then restart
                the frontend dev server.
              </p>
            </div>
          ) : loadError ? (
            <div className="map-empty">
              <h3 className="map-empty-title">Failed to load Google Maps</h3>
              <p className="map-empty-copy">
                {String(loadError?.message || "Unknown error")}
              </p>
            </div>
          ) : !isLoaded ? (
            <div className="map-empty">
              <h3 className="map-empty-title">Loading map…</h3>
              <p className="map-empty-copy">Initializing Google Maps SDK.</p>
            </div>
          ) : (
            <GoogleMap
              mapContainerStyle={{ height: "520px", width: "100%" }}
              center={center}
              zoom={mapZoom}
              onLoad={(map) => {
                mapRef.current = map;
              }}
              options={{
                streetViewControl: false,
                mapTypeControl: false,
                fullscreenControl: false,
              }}
              onClick={() => setSelected(null)}
            >
              {myLocation && (
                <Marker
                  position={myLocation}
                  icon={ICONS.me}
                  title="Your location"
                />
              )}

              {searchOrigin && (
                <Marker
                  position={searchOrigin}
                  title={`Searched: ${areaLabel || "Location"}`}
                />
              )}

              {HARDCODED_FACILITIES.map((facility) => (
                <Marker
                  key={facility.id}
                  position={facility.position}
                  icon={ICONS[facility.level]}
                  title={`${facility.name} — ${facility.doctors} doctors, ${facility.beds} beds`}
                  onClick={() => openHardcodedInfo(facility)}
                />
              ))}

              {placesWithMeta.map(({ place, position, availability }) => (
                <Marker
                  key={place.place_id}
                  position={position}
                  icon={ICONS[availability.level]}
                  title={place.name}
                  onClick={() => openPlaceInfo(place, position, availability)}
                />
              ))}

              {selected && (
                <InfoWindow
                  position={selected.position}
                  onCloseClick={() => setSelected(null)}
                >
                  {selected.facility ? (
                    <div className="gm-infowindow gm-infowindow--facility">
                      <div className="gm-title">{selected.facility.name}</div>
                      <div className="gm-availability">
                        <div className="gm-availability-row">
                          <span className="gm-availability-label">Doctors</span>
                          <span className="gm-availability-value">{selected.facility.doctors}</span>
                        </div>
                        <div className="gm-availability-row">
                          <span className="gm-availability-label">Beds</span>
                          <span className="gm-availability-value">{selected.facility.beds}</span>
                        </div>
                        <div className="gm-availability-row gm-availability-row--full">
                          <span className="gm-availability-label">Specialisation</span>
                          <span className="gm-availability-value gm-availability-spec">
                            {selected.facility.specialisation}
                          </span>
                        </div>
                      </div>
                      <div className="gm-meta">
                        <span className={`gm-pill gm-pill--${selected.facility.level}`}>
                          {selected.facility.level === "high"
                            ? "Best availability"
                            : selected.facility.level === "medium"
                              ? "Moderate availability"
                              : "Limited availability"}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="gm-infowindow">
                      <div className="gm-title">{selected.place.name}</div>
                      <div className="gm-sub">
                        {selected.place.vicinity || selected.place.formatted_address || "—"}
                      </div>
                      <div className="gm-meta">
                        <span className={`gm-pill gm-pill--${selected.availability.level}`}>
                          {selected.availability.label}
                        </span>
                        {selected.place.rating && (
                          <span className="gm-pill">⭐ {selected.place.rating}</span>
                        )}
                      </div>
                    </div>
                  )}
                </InfoWindow>
              )}
            </GoogleMap>
          )}
        </motion.div>

        <motion.aside
          className="facility-panel"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut", delay: 0.05 }}
        >
          <div className="auth-title-row">
            <div>
              <h2 className="auth-title">Nearby facilities</h2>
              <p className="auth-subtitle">
                {subtitle}
              </p>
            </div>
          </div>

          <form className="map-search" onSubmit={handleSearchArea}>
            <input
              className="map-search-input field-input"
              type="text"
              placeholder="Search an area or city (e.g. Indiranagar, Bangalore)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-outline">
              Search area
            </button>
          </form>

          <div className="map-controls">
            <button type="button" className="btn btn-outline" onClick={requestLocation}>
              Refresh location
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSearchNearMe}
              disabled={!isLoaded || !myLocation || isLoading}
            >
              {isLoading ? "Searching…" : "Search nearby"}
            </button>
          </div>

          <div className="map-legend">
            <span className="legend-item">
              <span className="legend-dot legend-dot--high" /> High
            </span>
            <span className="legend-item">
              <span className="legend-dot legend-dot--medium" /> Medium
            </span>
            <span className="legend-item">
              <span className="legend-dot legend-dot--low" /> Limited
            </span>
          </div>

          <div className="facility-list">
            {HARDCODED_FACILITIES.map((facility) => (
              <motion.button
                type="button"
                key={facility.id}
                className="facility-card"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => openHardcodedInfo(facility)}
              >
                <div className="facility-name">{facility.name}</div>
                <div className="facility-address facility-address--spec">
                  {facility.doctors} doctors · {facility.beds} beds
                </div>
                <div className="facility-meta">
                  <span className={`pill pill--${facility.level}`}>
                    <span className={`pill-dot pill-dot--${facility.level}`} />
                    {facility.level === "high"
                      ? "Best"
                      : facility.level === "medium"
                        ? "Moderate"
                        : "Limited"}
                  </span>
                  <span className="pill facility-spec-pill">{facility.specialisation}</span>
                </div>
              </motion.button>
            ))}
            {placesWithMeta.map(({ place, availability, distance, position }) => (
              <motion.button
                type="button"
                key={place.place_id}
                className="facility-card"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => openPlaceInfo(place, position, availability)}
              >
                <div className="facility-name">{place.name}</div>
                <div className="facility-address">
                  {place.vicinity || place.formatted_address || "—"}
                </div>

                <div className="facility-meta">
                  <span className={`pill pill--${availability.level}`}>
                    <span className={`pill-dot pill-dot--${availability.level}`} />
                    {availability.label}
                  </span>
                  <span className="pill">
                    <span className="pill-dot" />
                    {formatDistance(distance)}
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </motion.aside>
      </section>
    </div>
  );
};

export default FacilityFinder;
