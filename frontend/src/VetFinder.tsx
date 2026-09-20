import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLngExpression } from "leaflet";

const clinics = [
  {
    name: "Pet Care Veterinary Clinic",
    area: "Nagpur",
    lat: 21.1458,
    lng: 79.0882,
    distance: "2.1 km",
  },
  {
    name: "Animal Care Hospital",
    area: "Dharampeth",
    lat: 21.1377,
    lng: 79.0756,
    distance: "3.4 km",
  },
  {
    name: "Happy Paws Veterinary Center",
    area: "Manish Nagar",
    lat: 21.1127,
    lng: 79.0742,
    distance: "5.2 km",
  },
];

const mapCenter: LatLngExpression = [21.1458, 79.0882];

function VetFinder() {
  return (
    <section className="vet-finder-section" id="vet-finder">
      <div className="section-heading">
        <span>VET FINDER</span>
        <h2>Find Veterinary Care Near You</h2>
        <p>
          Locate nearby veterinary clinics and hospitals for your pet&apos;s
          care.
        </p>
      </div>

      <div className="vet-finder-layout">
        <div className="clinic-list">
          {clinics.map((clinic) => (
            <div className="clinic-card" key={clinic.name}>
              <div className="clinic-icon">🏥</div>

              <div className="clinic-info">
                <h3>{clinic.name}</h3>
                <p>📍 {clinic.area}</p>
                <span>{clinic.distance} away</span>
              </div>

              <button
                onClick={() =>
                  window.open(
                    `https://www.google.com/maps/search/?api=1&query=${clinic.lat},${clinic.lng}`,
                    "_blank"
                  )
                }
              >
                Directions
              </button>
            </div>
          ))}
        </div>

        <div className="map-card">
          <MapContainer
            center={mapCenter}
            zoom={12}
            scrollWheelZoom={false}
            className="vet-map"
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

            {clinics.map((clinic) => {
              const position: LatLngExpression = [clinic.lat, clinic.lng];

              return (
                <Marker key={clinic.name} position={position}>
                  <Popup>
                    <strong>{clinic.name}</strong>
                    <br />
                    {clinic.area}
                    <br />
                    {clinic.distance} away
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>
      </div>
    </section>
  );
}

export default VetFinder;