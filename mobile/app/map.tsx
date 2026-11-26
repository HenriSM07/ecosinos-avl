import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  Platform,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { useCollectionPoint } from "@/hooks/useCollectionPoint";
import { CollectionPoint } from "@/utils/models/CollectionPoint";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function MapScreen() {
  const { getAllCollectionPoints, loading, error } = useCollectionPoint();
  const [collectionPoints, setCollectionPoints] = useState<CollectionPoint[]>(
    []
  );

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
      points.map((point) => ({
        ...point,
        lat: point.location.coordinates[1],
        lng: point.location.coordinates[0],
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
                              if (address.zip) formatted += ', CEP: ' + address.zip;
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
                      '<p><span class="info-label">Criado em:</span> ' + new Date(point.createdAt).toLocaleDateString('pt-BR') + '</p>' +
                      '<p><span class="info-label">Atualizado em:</span> ' + new Date(point.updatedAt).toLocaleDateString('pt-BR') + '</p>' +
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

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#078428" />
          <Text style={styles.backButtonText}>Voltar</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Mapa de Pontos de Coleta</Text>

        <View style={styles.placeholder} />
      </View>

      {loading && (
        <View style={styles.overlay}>
          <View style={styles.loadingContainer}>
            <Ionicons name="reload-circle" size={40} color="#078428" />
            <Text style={styles.loadingText}>
              Carregando pontos de coleta...
            </Text>
          </View>
        </View>
      )}

      {error && (
        <View style={styles.overlay}>
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={40} color="#ff4444" />
            <Text style={styles.errorText}>Erro ao carregar mapa</Text>
            <Text style={styles.errorSubtext}>{error}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => window.location.reload()}
            >
              <Text style={styles.retryButtonText}>Tentar Novamente</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.mapContainer}>
        {Platform.OS === "web" ? (
          <iframe
            srcDoc={generateLeafletHTML(collectionPoints)}
            style={styles.webMap}
            title="Mapa de Pontos de Coleta"
          />
        ) : (
          <WebView
            source={{ html: generateLeafletHTML(collectionPoints) }}
            style={styles.mobileMap}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            scalesPageToFit={true}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    backgroundColor: "#ffffff",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
  },
  backButtonText: {
    marginLeft: 4,
    color: "#078428",
    fontSize: 16,
    fontWeight: "500",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#078428",
    textAlign: "center",
    marginBottom: 10,
  },
  placeholder: {
    width: 80,
  },
  mapContainer: {
    flex: 1,
  },
  webMap: {
    width: "100%",
    height: "100%",
    borderWidth: 0,
  },
  mobileMap: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
    padding: 24,
    borderRadius: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#078428",
    textAlign: "center",
  },
  errorContainer: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
    padding: 24,
    borderRadius: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    maxWidth: "80%",
  },
  errorText: {
    marginTop: 12,
    fontSize: 18,
    fontWeight: "bold",
    color: "#ff4444",
    textAlign: "center",
  },
  errorSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: "#666666",
    textAlign: "center",
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: "#078428",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
});
