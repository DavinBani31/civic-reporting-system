import React, { useRef, useEffect, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

interface LeafletMapProps {
  latitude?: number | string;
  longitude?: number | string;
  selectable?: boolean;
  onLocationSelect?: (lat: number, lng: number) => void;
  style?: object;
}

const LEAFLET_HTML = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { margin: 0; padding: 0; }
    html, body, #map { width: 100%; height: 100%; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: false }).setView([-6.2, 106.8], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OSM',
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    var marker = null;

    function setMarker(lat, lng, fly) {
      if (marker) {
        marker.setLatLng([lat, lng]);
      } else {
        marker = L.marker([lat, lng], { draggable: false }).addTo(map);
      }
      if (fly) {
        map.flyTo([lat, lng], 16, { duration: 0.8 });
      }
    }

    map.on('click', function(e) {
      var lat = parseFloat(e.latlng.lat.toFixed(6));
      var lng = parseFloat(e.latlng.lng.toFixed(6));
      setMarker(lat, lng, false);
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'location', latitude: lat, longitude: lng }));
    });

    // Listen for messages from React Native
    window.addEventListener('message', function(event) {
      try {
        var data = JSON.parse(event.data);
        if (data.type === 'setLocation') {
          setMarker(data.latitude, data.longitude, true);
        }
      } catch(e) {}
    });

    // Also listen for document message (Android)
    document.addEventListener('message', function(event) {
      try {
        var data = JSON.parse(event.data);
        if (data.type === 'setLocation') {
          setMarker(data.latitude, data.longitude, true);
        }
      } catch(e) {}
    });
  </script>
</body>
</html>
`;

export default function LeafletMap({ latitude, longitude, selectable = true, onLocationSelect, style }: LeafletMapProps) {
  const webViewRef = useRef<WebView>(null);

  useEffect(() => {
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (lat && lng && webViewRef.current) {
      webViewRef.current.postMessage(JSON.stringify({ type: 'setLocation', latitude: lat, longitude: lng }));
    }
  }, [latitude, longitude]);

  const handleMessage = useCallback((event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'location' && selectable && onLocationSelect) {
        onLocationSelect(data.latitude, data.longitude);
      }
    } catch (e) {
      // ignore
    }
  }, [selectable, onLocationSelect]);

  return (
    <View style={[styles.container, style]}>
      <WebView
        ref={webViewRef}
        source={{ html: LEAFLET_HTML }}
        style={styles.webview}
        onMessage={handleMessage}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
        scrollEnabled={false}
        nestedScrollEnabled
        originWhitelist={['*']}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 220,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  webview: {
    flex: 1,
  },
});
