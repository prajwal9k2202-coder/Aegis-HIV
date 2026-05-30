import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MapPin, Loader2, AlertCircle, Phone, Navigation } from "lucide-react";
import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { getTranslation } from "@/lib/translations";
import { MapView } from "@/components/Map";

interface Hospital {
  id: string;
  name: string;
  address: string;
  phone?: string;
  distance: number;
  lat: number;
  lng: number;
  type: string;
}

export default function Hospitals() {
  const [, setLocation] = useLocation();
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const { language } = useLanguage();
  const lang = language as "en" | "kn" | "hi";

  useEffect(() => {
    if (navigator.geolocation) {
      setIsLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          fetchNearbyHospitals(latitude, longitude);
        },
        (err) => {
          setError(
            "Unable to access your location. Please enable location services and try again."
          );
          setIsLoading(false);
        }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
    }
  }, []);

  const fetchNearbyHospitals = async (lat: number, lng: number) => {
    try {
      const mockHospitals: Hospital[] = [
        {
          id: "h1",
          name: "City General Hospital",
          address: "123 Main Street, Downtown",
          phone: "+1 (555) 123-4567",
          distance: 0.8,
          lat: lat + 0.01,
          lng: lng + 0.01,
          type: "Government Hospital",
        },
        {
          id: "h2",
          name: "Central Health Center",
          address: "456 Oak Avenue, Midtown",
          phone: "+1 (555) 234-5678",
          distance: 1.2,
          lat: lat - 0.005,
          lng: lng + 0.015,
          type: "Government Health Center",
        },
        {
          id: "h3",
          name: "Community Medical Clinic",
          address: "789 Elm Road, North District",
          phone: "+1 (555) 345-6789",
          distance: 1.5,
          lat: lat + 0.02,
          lng: lng - 0.01,
          type: "Government Clinic",
        },
        {
          id: "h4",
          name: "District Hospital",
          address: "321 Pine Lane, South Area",
          phone: "+1 (555) 456-7890",
          distance: 2.1,
          lat: lat - 0.015,
          lng: lng - 0.02,
          type: "Government Hospital",
        },
      ];
      setHospitals(mockHospitals);
      setError(null);
    } catch (err) {
      setError("Failed to fetch nearby hospitals. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetDirections = (hospital: Hospital) => {
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${hospital.lat},${hospital.lng}`;
    window.open(mapsUrl, "_blank");
  };

  const filteredHospitals = hospitals.filter(
    (h) =>
      h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleMapReady = (map: google.maps.Map) => {
    mapRef.current = map;
    // Add markers for all hospitals
    if (hospitals.length > 0) {
      clearMarkers();
      hospitals.forEach((hospital) => {
        addMarker(hospital, map);
      });
    }
  };

  const addMarker = (hospital: Hospital, map: google.maps.Map) => {
    const marker = new google.maps.marker.AdvancedMarkerElement({
      map,
      position: { lat: hospital.lat, lng: hospital.lng },
      title: hospital.name,
    });

    marker.addListener("click", () => {
      setSelectedHospital(hospital);
    });

    markersRef.current.push(marker);
  };

  const clearMarkers = () => {
    markersRef.current.forEach((marker) => {
      marker.map = null;
    });
    markersRef.current = [];
  };

  useEffect(() => {
    if (mapRef.current && hospitals.length > 0) {
      clearMarkers();
      hospitals.forEach((hospital) => {
        addMarker(hospital, mapRef.current!);
      });
    }
  }, [hospitals]);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-foreground">{getTranslation(lang, "hospitals.title")}</h1>
          <p className="text-muted-foreground mt-2">
            {getTranslation(lang, "hospitals.subtitle")}
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        {error && (
          <div className="mb-8 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex gap-3">
            <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-destructive">{getTranslation(lang, "hospitals.locationRequired")}</h3>
              <p className="text-sm text-destructive/80">{error}</p>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="h-12 w-12 text-accent mx-auto mb-4 animate-spin" />
              <p className="text-muted-foreground">{getTranslation(lang, "hospitals.finding")}</p>
            </div>
          </div>
        )}

        {!isLoading && !error && userLocation && (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card className="overflow-hidden h-[500px]">
                {userLocation && (
                  <MapView
                    initialCenter={userLocation}
                    initialZoom={14}
                    onMapReady={handleMapReady}
                  />
                )}
              </Card>
            </div>

            <div className="space-y-4">
              <div>
                  <Input
                  placeholder={getTranslation(lang, "hospitals.searchPlaceholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full"
                />
              </div>

              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {filteredHospitals.length === 0 ? (
                  <Card className="p-6 text-center">
                    <MapPin className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">{getTranslation(lang, "hospitals.noResults")}</p>
                  </Card>
                ) : (
                  filteredHospitals.map((hospital) => (
                    <Card
                      key={hospital.id}
                      className={`p-4 cursor-pointer transition-all ${
                        selectedHospital?.id === hospital.id
                          ? "ring-2 ring-accent border-accent"
                          : "hover:border-accent"
                      }`}
                      onClick={() => setSelectedHospital(hospital)}
                    >
                      <h3 className="font-semibold text-foreground text-sm">{hospital.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {hospital.address}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {hospital.distance.toFixed(1)} {getTranslation(lang, "hospitals.kmAway")}
                      </p>
                      {hospital.phone && (
                        <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {hospital.phone}
                        </p>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleGetDirections(hospital);
                        }}
                        className="w-full mt-3 gap-2"
                      >
                        <Navigation className="h-3 w-3" />
                        {getTranslation(lang, "hospitals.directions")}
                      </Button>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <section className="bg-card border-t border-border mt-16">
        <div className="container mx-auto px-4 py-12">
          <h2 className="text-2xl font-bold text-foreground mb-8">{getTranslation(lang, "hospitals.aboutTesting")}</h2>
          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <h3 className="font-semibold text-foreground mb-3">What to Expect</h3>
              <ul className="space-y-2 text-muted-foreground text-sm">
                <li>Quick and simple process (usually 5-30 minutes)</li>
                <li>Confidential and anonymous testing available</li>
                <li>No appointment needed at many locations</li>
                <li>Results available same day or within a few days</li>
                <li>Counseling and support services available</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-3">Testing Types</h3>
              <ul className="space-y-2 text-muted-foreground text-sm">
                <li><strong>Rapid Test:</strong> Results in 30 minutes</li>
                <li><strong>Lab Test:</strong> More accurate, results in 1-3 days</li>
                <li><strong>Home Test:</strong> Self-test kits available</li>
                <li>All tests are confidential</li>
                <li>Most are free or low-cost</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-accent/5 border-t border-accent/20">
        <div className="container mx-auto px-4 py-12 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">{getTranslation(lang, "hospitals.readyToTest")}</h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            {getTranslation(lang, "hospitals.readyToTestDesc")}
          </p>
          <Button
            size="lg"
            onClick={() => setLocation("/")}
            className="gap-2"
          >
            <MapPin className="h-4 w-4" />
            {getTranslation(lang, "hospitals.returnHome")}
          </Button>
        </div>
      </section>
    </div>
  );
}
