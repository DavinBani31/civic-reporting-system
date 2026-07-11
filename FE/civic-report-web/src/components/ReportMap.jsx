"use client";

import { useEffect, useRef, useState } from "react";

const DEFAULT_CENTER = [-6.2088, 106.8456];

function loadLeaflet() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.L) return Promise.resolve(window.L);

  return new Promise((resolve, reject) => {
    const existingScript = document.querySelector("script[data-leaflet]");
    const existingCss = document.querySelector("link[data-leaflet]");

    if (!existingCss) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      link.dataset.leaflet = "true";
      document.head.appendChild(link);
    }

    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(window.L));
      existingScript.addEventListener("error", reject);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.dataset.leaflet = "true";
    script.async = true;
    script.onload = () => resolve(window.L);
    script.onerror = () => reject(new Error("Gagal memuat peta."));
    document.body.appendChild(script);
  });
}

export default function ReportMap({ reports = [], value, onChange, selectable = false, className = "" }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerLayerRef = useRef(null);
  const pickerMarkerRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let disposed = false;

    loadLeaflet()
      .then((L) => {
        if (!L || disposed || !containerRef.current || mapRef.current) return;
        const center = value?.latitude && value?.longitude
          ? [Number(value.latitude), Number(value.longitude)]
          : DEFAULT_CENTER;

        mapRef.current = L.map(containerRef.current, { scrollWheelZoom: false }).setView(center, 12);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: "&copy; OpenStreetMap contributors",
        }).addTo(mapRef.current);
        markerLayerRef.current = L.layerGroup().addTo(mapRef.current);

        if (selectable) {
          mapRef.current.on("click", (event) => {
            const latitude = Number(event.latlng.lat.toFixed(6));
            const longitude = Number(event.latlng.lng.toFixed(6));
            onChange?.({ latitude, longitude });
          });
        }
      })
      .catch(() => setFailed(true));

    return () => {
      disposed = true;
    };
  }, [onChange, selectable, value?.latitude, value?.longitude]);

  useEffect(() => {
    const L = typeof window !== "undefined" ? window.L : null;
    if (!L || !mapRef.current || !markerLayerRef.current) return;

    markerLayerRef.current.clearLayers();
    reports
      .filter((report) => report.latitude && report.longitude)
      .forEach((report) => {
        L.marker([Number(report.latitude), Number(report.longitude)])
          .bindPopup(`<strong>${report.title}</strong><br/>${report.address || "Lokasi laporan"}`)
          .addTo(markerLayerRef.current);
      });
  }, [reports]);

  useEffect(() => {
    const L = typeof window !== "undefined" ? window.L : null;
    if (!L || !mapRef.current || !value?.latitude || !value?.longitude) return;

    const latLng = [Number(value.latitude), Number(value.longitude)];
    if (!pickerMarkerRef.current) {
      pickerMarkerRef.current = L.marker(latLng, { draggable: selectable }).addTo(mapRef.current);
      if (selectable) {
        pickerMarkerRef.current.on("dragend", (event) => {
          const position = event.target.getLatLng();
          onChange?.({ latitude: Number(position.lat.toFixed(6)), longitude: Number(position.lng.toFixed(6)) });
        });
      }
    } else {
      pickerMarkerRef.current.setLatLng(latLng);
    }
    mapRef.current.setView(latLng, Math.max(mapRef.current.getZoom(), 13));
  }, [onChange, selectable, value?.latitude, value?.longitude]);

  if (failed) {
    return (
      <div className={`flex min-h-72 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 p-6 text-center text-sm font-semibold text-slate-600 ${className}`}>
        Peta belum bisa dimuat. Koordinat tetap bisa diisi manual dari form.
      </div>
    );
  }

  return <div ref={containerRef} className={`map-surface min-h-80 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 ${className}`} />;
}
