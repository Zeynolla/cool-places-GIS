"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import { ALMATY_CONFIG } from "@coolplaces/database/city";

interface MapPinPickerProps {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
}

export function MapPinPicker({ lat, lng, onChange }: MapPinPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialLng = Number.isFinite(lng) ? lng : ALMATY_CONFIG.center.lng;
    const initialLat = Number.isFinite(lat) ? lat : ALMATY_CONFIG.center.lat;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: ALMATY_CONFIG.mapStyleUrl,
      center: [initialLng, initialLat],
      zoom: 13.4,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");

    const marker = new maplibregl.Marker({
      color: "#e11d48",
      draggable: true,
    })
      .setLngLat([initialLng, initialLat])
      .addTo(map);

    marker.on("dragend", () => {
      const pos = marker.getLngLat();
      onChangeRef.current(
        Number(pos.lat.toFixed(5)),
        Number(pos.lng.toFixed(5))
      );
    });

    map.on("click", (e) => {
      const nextLat = Number(e.lngLat.lat.toFixed(5));
      const nextLng = Number(e.lngLat.lng.toFixed(5));
      marker.setLngLat([nextLng, nextLat]);
      onChangeRef.current(nextLat, nextLng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!markerRef.current || !mapRef.current) return;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    const cur = markerRef.current.getLngLat();
    if (Math.abs(cur.lat - lat) > 0.00001 || Math.abs(cur.lng - lng) > 0.00001) {
      markerRef.current.setLngLat([lng, lat]);
    }
  }, [lat, lng]);

  return (
    <div className="space-y-1.5">
      <div
        ref={containerRef}
        className="h-72 w-full rounded-2xl overflow-hidden border border-slate-300 bg-slate-200 shadow-inner"
      />
      <p className="text-[11px] text-slate-500">
        Кликните в любое место на карте Алматы или перетащите красный маркер — координаты обновятся автоматически.
      </p>
    </div>
  );
}
