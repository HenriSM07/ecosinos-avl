import React, { useEffect, useState } from "react";
import { 
  StyleSheet, 
  View, 
  Text, 
  Platform, 
  TouchableOpacity 
} from "react-native";
import { WebView } from "react-native-webview";
import { useCollectionPoint } from "@/hooks/useCollectionPoint";
import { CollectionPoint } from "@/utils/models/CollectionPoint";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function MapSection() {
  const { getAllCollectionPoints, loading, error } = useCollectionPoint();
  const [collectionPoints, setCollectionPoints] = useState<CollectionPoint[]>([]);

  useEffect(() => {
    const fetchCollectionPoints = async () => {
      try {
        const response = await getAllCollectionPoints();
        if (response?.collectionPoints) {
          setCollectionPoints(response.collectionPoints);
        }
      } catch (err) {
        console.error("Erro ao buscar pontos de coleta:", err);
      }
    };

    fetchCollectionPoints();
  }, []);

  const generateLeafletHTML = (points: CollectionPoint[]) => {
    const pointsJSON = JSON.stringify(
      points.map(point => ({
        name: point.name,
        address: point.address,
        lat: point.location.coordinates[1],
        lng: point.location.coordinates[0],
        owner: point.owner,
      }))
    );

    return `
      <!DOCTYPE html>
      <html>
      <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Pontos de Coleta</title>
          <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
          <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
          <style>
              body { 
                  margin: 0; 
                  padding: 0; 
                  font-family: Arial, sans-serif;
              }
              #map { 
                  width: 100%; 
                  height: 100vh; 
              }
              .leaflet-popup-content {
                  font-family: Arial, sans-serif;
                  min-width: 250px;
              }
              .leaflet-popup-content h3 {
                  color: #078428;
                  margin: 0 0 12px 0;
                  font-size: 18px;
                  border-bottom: 2px solid #078428;
                  padding-bottom: 8px;
              }
              .leaflet-popup-content p {
                  margin: 8px 0;
                  color: #333;
                  line-height: 1.4;
              }
              .leaflet-popup-content .info-label {
                  font-weight: bold;
                  color: #078428;
              }
              .leaflet-popup-content .owner-info {
                  background-color: #f5f5f5;
                  padding: 10px;
                  border-radius: 6px;
                  margin-top: 12px;
                  border-left: 3px solid #078428;
              }
              .leaflet-popup-content .date-info {
                  font-size: 12px;
                  color: #666;
                  margin-top: 10px;
                  border-top: 1px dashed #ccc;
                  padding-top: 8px;
              }
          </style>
      </head>
      <body>
          <div id="map"></div>
          <script>
              var map = L.map('map').setView([-29.79483, -51.15361], 13);
              
              L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                  attribution: '© OpenStreetMap contributors'
              }).addTo(map);
              
              var recycleIcon = L.icon({
                  iconUrl: 'https://raw.githubusercontent.com/EcoSinos/eco-sinos-assets/refs/heads/main/recycle.svg',
                  iconSize: [25, 25],
                  iconAnchor: [20, 20],
                  popupAnchor: [0, -20]
              });
              
              var collectionPoints = ${pointsJSON};
              
              collectionPoints.forEach(function(point) {
                  var marker = L.marker([point.lat, point.lng], {icon: recycleIcon}).addTo(map);
                  
                  function formatAddress(address) {
                      if (typeof address === 'string') {
                          return address;
                      } else if (typeof address === 'object' && address !== null) {
                          if (address.street) {
                              var formatted = address.street;
                              if (address.number) formatted += ', ' + address.number;
                              if (address.neighborhood) formatted += ' - ' + address.neighborhood;
                              if (address.city) formatted += ', ' + address.city;
                              if (address.state) formatted += ' - ' + address.state;
                              if (address.zipCode) formatted += ', CEP: ' + address.zipCode;
                              return formatted;
                          } else {
                              return JSON.stringify(address);
                          }
                      } else {
                          return 'Endereço não disponível';
                      }
                  }
                  
                  var formattedAddress = formatAddress(point.address);
                  
                  var popupContent = '<div>' +
                      '<h3>' + point.name + '</h3>' +
                      '<p><span class="info-label">Endereço:</span> ' + formattedAddress + '</p>' +
                      '<div class="owner-info">' +
                      '<p><span class="info-label">Responsável:</span> ' + point.owner.name + '</p>' +
                      '<p><span class="info-label">Email:</span> ' + point.owner.email + '</p>' +
                      '</div>' +
                      '<div class="date-info">' +
                      '</div>' +
                      '</div>';
                  
                  marker.bindPopup(popupContent);
              });
              
              if (collectionPoints.length === 0) {
                  map.locate({setView: true, maxZoom: 16});
                  
                  function onLocationFound(e) {
                      var radius = e.accuracy / 2;
                      L.marker(e.latlng).addTo(map)
                          .bindPopup("Você está aqui").openPopup();
                      L.circle(e.latlng, radius).addTo(map);
                  }
                  
                  map.on('locationfound', onLocationFound);
                  
                  function onLocationError(e) {
                      console.log("Erro de localização: " + e.message);
                  }
                  
                  map.on('locationerror', onLocationError);
              }
          </script>
      </body>
      </html>
    `;
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.mapTitle}>Nossos Pontos de Coleta</Text>
      <TouchableOpacity 
        style={styles.fullscreenButton}
        onPress={() => router.push("/map")}
      >
        <Ionicons name="expand" size={20} color="#078428" />
        <Text style={styles.fullscreenButtonText}>Tela Cheia</Text>
      </TouchableOpacity>
    </View>
  );

  if (Platform.OS === "web") {
    return (
      <View style={styles.mapSection}>
        {renderHeader()}
        
        {loading && <Text style={styles.loadingText}>Carregando pontos...</Text>}
        {error && <Text style={styles.errorText}>Erro: {error}</Text>}

        <View style={styles.mapContainer}>
          <iframe
            srcDoc={generateLeafletHTML(collectionPoints)}
            style={styles.webMap}
            title="Mapa de Pontos de Coleta"
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.mapSection}>
      {renderHeader()}
      
      {loading && <Text style={styles.loadingText}>Carregando pontos...</Text>}
      {error && <Text style={styles.errorText}>Erro: {error}</Text>}

      <View style={styles.mapContainer}>
        <WebView
          source={{ html: generateLeafletHTML(collectionPoints) }}
          style={styles.mobileMap}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          scalesPageToFit={true}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mapSection: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 20,
    paddingVertical: 30,
    marginTop: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  mapTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000000",
    textAlign: "left",
  },
  fullscreenButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f9f0",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#078428",
  },
  fullscreenButtonText: {
    marginLeft: 8,
    color: "#078428",
    fontWeight: "500",
    fontSize: 14,
  },
  mapContainer: {
    borderRadius: 12,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  webMap: {
    width: "100%",
    height: 400,
    borderWidth: 0,
    borderRadius: 12,
  },
  mobileMap: {
    width: "100%",
    height: 300,
  },
  loadingText: {
    textAlign: "center",
    marginBottom: 10,
    color: "#666",
  },
  errorText: {
    textAlign: "center",
    marginBottom: 10,
    color: "red",
  },
});