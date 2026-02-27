import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { motion } from "framer-motion";
import "leaflet/dist/leaflet.css";
import API from "../api/api";

const defaultCenter = [20.5937, 78.9629];

const FacilityFinder = () => {
  const [facilities, setFacilities] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchFacilities();
  }, []);

  const fetchFacilities = async () => {
    try {
      setIsLoading(true);
      const res = await API.get("/facilities"); // change endpoint if needed
      setFacilities(res.data || []);
    } catch (error) {
      console.error("Error fetching facilities", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <section className="page-header">
        <span className="page-kicker">Live coverage</span>
        <h1 className="page-title">Facility map & proximity view</h1>
        <p className="page-subtitle">
          Explore nearby facilities on an interactive map. Pan, zoom, and tap
          any marker to see key details.
        </p>
      </section>

      <section className="map-layout">
        <motion.div
          className="map-shell"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <MapContainer
            center={defaultCenter}
            zoom={5}
            scrollWheelZoom
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {facilities.map((facility) => (
              <Marker
                key={facility.id}
                position={[facility.latitude, facility.longitude]}
              >
                <Popup>
                  <strong>{facility.name}</strong>
                  <br />
                  {facility.address}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </motion.div>

        <motion.aside
          className="facility-panel"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut", delay: 0.05 }}
        >
          <div className="auth-title-row">
            <div>
              <h2 className="auth-title">Facilities in view</h2>
              <p className="auth-subtitle">
                {isLoading
                  ? "Loading facilities from the server…"
                  : facilities.length
                  ? `Showing ${facilities.length} facilities from your backend.`
                  : "No facilities loaded yet — add some on the backend to see them here."}
              </p>
            </div>
          </div>

          <div className="facility-list">
            {facilities.map((facility) => (
              <motion.button
                type="button"
                key={facility.id}
                className="facility-card"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
              >
                <div className="facility-name">{facility.name}</div>
                <div className="facility-address">{facility.address}</div>

                <div className="facility-meta">
                  <span className="pill">
                    <span className="pill-dot" />
                    Lat: {facility.latitude?.toFixed?.(2)} Lon:{" "}
                    {facility.longitude?.toFixed?.(2)}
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
