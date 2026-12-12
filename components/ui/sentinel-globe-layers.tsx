"use client";

import type * as MapLibreGLType from "maplibre-gl";
import * as MapLibreGL from "maplibre-gl";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useMap } from "@/components/ui/mapcn-marker-content";
export interface GlobeDestination {
  id: string;
  iso: string;
  nameEn: string;
  nameId: string;
  capital: string;
  riskLevel: 1 | 2 | 3 | 4;
  riskCategory: "LOW" | "ELEVATED" | "CRITICAL";
  lng: number;
  lat: number;
  imageUrl: string;
}

const SOURCE_ID = "sentinel-destinations-source";
const CLUSTER_LAYER_ID = "sentinel-clusters";
const CLUSTER_COUNT_LAYER_ID = "sentinel-cluster-count";
const SELECTED_RING_LAYER_ID = "sentinel-selected-ring";
const POINT_LAYER_ID = "sentinel-unclustered-point";
const LABEL_LAYER_ID = "sentinel-unclustered-label";

const RISK_COLOR_EXPRESSION: MapLibreGLType.ExpressionSpecification = [
  "match",
  ["get", "riskLevel"],
  4,
  "#e11d48",
  3,
  "#d97706",
  2,
  "#f59e0b",
  "#10b981",
];

const CLUSTER_RISK_COLOR_EXPRESSION: MapLibreGLType.ExpressionSpecification = [
  "match",
  ["get", "maxRisk"],
  4,
  "#e11d48",
  3,
  "#d97706",
  2,
  "#f59e0b",
  "#10b981",
];

function getRiskBadgeStyle(level: 1 | 2 | 3 | 4): string {
  if (level === 1) return "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30";
  if (level === 2) return "bg-amber-500/20 text-amber-300 border border-amber-400/30";
  if (level === 3) return "bg-amber-600/25 text-amber-200 border border-amber-400/40";
  return "bg-rose-500/25 text-rose-200 border border-rose-400/40";
}

function getRiskLabel(category: GlobeDestination["riskCategory"], isId: boolean): string {
  if (!isId) return category;
  if (category === "LOW") return "RENDAH";
  if (category === "ELEVATED") return "WASPADA";
  return "KRITIS";
}

type RiskClusterLayerProps<T extends GlobeDestination> = {
  countries: T[];
  selectedId: string;
  hasInvalidQuery: boolean;
  isId: boolean;
  onSelectCountry: (country: T) => void;
};

export function RiskClusterLayer<T extends GlobeDestination>({
  countries,
  selectedId,
  hasInvalidQuery,
  isId,
  onSelectCountry,
}: RiskClusterLayerProps<T>) {
  const { map, isLoaded } = useMap();
  const [hoveredCountry, setHoveredCountry] = useState<T | null>(null);
  const popupContainer = useMemo(() => document.createElement("div"), []);
  const popupRef = useRef<MapLibreGL.Popup | null>(null);
  const countriesByIdRef = useRef<Record<string, T>>({});
  const onSelectRef = useRef(onSelectCountry);
  useEffect(() => {
    onSelectRef.current = onSelectCountry;
  }, [onSelectCountry]);

  const { geojson, countriesById } = useMemo(() => {
    const byId: Record<string, T> = {};
    const features: GeoJSON.Feature<GeoJSON.Point>[] = countries.map((country) => {
      byId[country.id] = country;
      return {
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: [country.lng, country.lat],
        },
        properties: {
          id: country.id,
          iso: country.iso,
          riskLevel: country.riskLevel,
          label: `${country.iso} (L${country.riskLevel})`,
        },
      };
    });
    return {
      geojson: {
        type: "FeatureCollection" as const,
        features,
      },
      countriesById: byId,
    };
  }, [countries]);

  const geojsonRef = useRef(geojson);
  useEffect(() => {
    countriesByIdRef.current = countriesById;
    geojsonRef.current = geojson;
  }, [countriesById, geojson]);

  const activeSelectedId = hasInvalidQuery ? "" : selectedId;
  const activeSelectedIdRef = useRef(activeSelectedId);
  useEffect(() => {
    activeSelectedIdRef.current = activeSelectedId;
  }, [activeSelectedId]);

  useEffect(() => {
    if (!map) return;

    const popup = new MapLibreGL.Popup({
      offset: 16,
      closeButton: false,
      closeOnClick: false,
    }).setMaxWidth("none");
    popup.setDOMContent(popupContainer);
    popupRef.current = popup;

    const ensureLayers = () => {
      if (!map.isStyleLoaded()) return;

      const existingSource = map.getSource(SOURCE_ID) as MapLibreGL.GeoJSONSource | undefined;
      if (existingSource) {
        existingSource.setData(geojsonRef.current);
      } else {
        map.addSource(SOURCE_ID, {
          type: "geojson",
          data: geojsonRef.current,
          cluster: true,
          clusterMaxZoom: 3.5,
          clusterRadius: 46,
          clusterProperties: {
            maxRisk: ["max", ["get", "riskLevel"]],
          },
        });
      }

      if (!map.getLayer(CLUSTER_LAYER_ID)) {
        map.addLayer({
          id: CLUSTER_LAYER_ID,
          type: "circle",
          source: SOURCE_ID,
          filter: ["has", "point_count"],
          paint: {
            "circle-color": CLUSTER_RISK_COLOR_EXPRESSION,
            "circle-opacity": 0.86,
            "circle-radius": [
              "step",
              ["get", "point_count"],
              17,
              6,
              21,
              15,
              25,
            ],
            "circle-stroke-width": 2.5,
            "circle-stroke-color": "rgba(255, 255, 255, 0.85)",
          },
        });
      }

      if (!map.getLayer(CLUSTER_COUNT_LAYER_ID)) {
        map.addLayer({
          id: CLUSTER_COUNT_LAYER_ID,
          type: "symbol",
          source: SOURCE_ID,
          filter: ["has", "point_count"],
          layout: {
            "text-field": ["concat", "[", ["to-string", ["get", "point_count"]], "]"],
            "text-size": 11,
            "text-font": ["Open Sans Bold", "Arial Unicode MS Bold"],
            "text-allow-overlap": true,
          },
          paint: {
            "text-color": "#ffffff",
          },
        });
      }

      if (!map.getLayer(SELECTED_RING_LAYER_ID)) {
        map.addLayer({
          id: SELECTED_RING_LAYER_ID,
          type: "circle",
          source: SOURCE_ID,
          filter: ["all", ["!", ["has", "point_count"]], ["==", ["get", "id"], activeSelectedIdRef.current]],
          paint: {
            "circle-radius": 14,
            "circle-color": "rgba(45, 212, 191, 0.22)",
            "circle-stroke-width": 2.5,
            "circle-stroke-color": "#2dd4bf",
          },
        });
      }

      if (!map.getLayer(POINT_LAYER_ID)) {
        map.addLayer({
          id: POINT_LAYER_ID,
          type: "circle",
          source: SOURCE_ID,
          filter: ["!", ["has", "point_count"]],
          paint: {
            "circle-color": RISK_COLOR_EXPRESSION,
            "circle-radius": 7.5,
            "circle-stroke-width": 2,
            "circle-stroke-color": "#ffffff",
          },
        });
      }

      if (!map.getLayer(LABEL_LAYER_ID)) {
        map.addLayer({
          id: LABEL_LAYER_ID,
          type: "symbol",
          source: SOURCE_ID,
          filter: ["!", ["has", "point_count"]],
          layout: {
            "text-field": ["get", "label"],
            "text-size": 10,
            "text-offset": [0, -1.6],
            "text-anchor": "bottom",
            "text-allow-overlap": false,
          },
          paint: {
            "text-color": "#f8fafc",
            "text-halo-color": "rgba(2, 6, 23, 0.9)",
            "text-halo-width": 1.5,
          },
        });
      }
    };

    const handleClusterClick = async (e: MapLibreGL.MapMouseEvent) => {
      const features = map.queryRenderedFeatures(e.point, { layers: [CLUSTER_LAYER_ID] });
      const cluster = features[0];
      if (!cluster || cluster.geometry.type !== "Point") return;
      const clusterId = cluster.properties?.cluster_id as number | undefined;
      if (clusterId === undefined) return;
      const source = map.getSource(SOURCE_ID) as MapLibreGL.GeoJSONSource | undefined;
      if (!source) return;

      try {
        const zoom = await source.getClusterExpansionZoom(clusterId);
        const [lng, lat] = cluster.geometry.coordinates as [number, number];
        map.easeTo({
          center: [lng, lat],
          zoom: zoom + 0.5,
          duration: 550,
        });
      } catch {
        // Ignore if source was removed during transition
      }
    };

    const handlePointClick = (e: MapLibreGL.MapMouseEvent) => {
      const features = map.queryRenderedFeatures(e.point, { layers: [POINT_LAYER_ID] });
      const featureId = features[0]?.properties?.id as string | undefined;
      if (!featureId) return;
      const country = countriesByIdRef.current[featureId];
      if (country) {
        onSelectRef.current(country);
      }
    };

    const handlePointMouseMove = (e: MapLibreGL.MapMouseEvent) => {
      const features = map.queryRenderedFeatures(e.point, { layers: [POINT_LAYER_ID] });
      const featureId = features[0]?.properties?.id as string | undefined;
      if (!featureId) return;
      const country = countriesByIdRef.current[featureId];
      if (!country) return;
      map.getCanvas().style.cursor = "pointer";
      setHoveredCountry(country);
      popup.setLngLat([country.lng, country.lat]).addTo(map);
    };

    const handlePointMouseLeave = () => {
      map.getCanvas().style.cursor = "";
      setHoveredCountry(null);
      popup.remove();
    };

    const handleClusterMouseEnter = () => {
      map.getCanvas().style.cursor = "pointer";
    };

    const handleClusterMouseLeave = () => {
      map.getCanvas().style.cursor = "";
    };

    if (isLoaded) {
      ensureLayers();
    }

    map.on("style.load", ensureLayers);
    map.on("click", CLUSTER_LAYER_ID, handleClusterClick);
    map.on("click", POINT_LAYER_ID, handlePointClick);
    map.on("mousemove", POINT_LAYER_ID, handlePointMouseMove);
    map.on("mouseleave", POINT_LAYER_ID, handlePointMouseLeave);
    map.on("mouseenter", CLUSTER_LAYER_ID, handleClusterMouseEnter);
    map.on("mouseleave", CLUSTER_LAYER_ID, handleClusterMouseLeave);

    return () => {
      map.off("style.load", ensureLayers);
      map.off("click", CLUSTER_LAYER_ID, handleClusterClick);
      map.off("click", POINT_LAYER_ID, handlePointClick);
      map.off("mousemove", POINT_LAYER_ID, handlePointMouseMove);
      map.off("mouseleave", POINT_LAYER_ID, handlePointMouseLeave);
      map.off("mouseenter", CLUSTER_LAYER_ID, handleClusterMouseEnter);
      map.off("mouseleave", CLUSTER_LAYER_ID, handleClusterMouseLeave);
      popup.remove();

      const layerIds = [
        LABEL_LAYER_ID,
        POINT_LAYER_ID,
        SELECTED_RING_LAYER_ID,
        CLUSTER_COUNT_LAYER_ID,
        CLUSTER_LAYER_ID,
      ];
      for (const id of layerIds) {
        if (map.getLayer(id)) map.removeLayer(id);
      }
      if (map.getSource(SOURCE_ID)) {
        map.removeSource(SOURCE_ID);
      }
    };
  }, [map, isLoaded, popupContainer]);

  useEffect(() => {
    if (!map || !isLoaded) return;
    const source = map.getSource(SOURCE_ID) as MapLibreGL.GeoJSONSource | undefined;
    if (source) {
      source.setData(geojson);
    }
  }, [map, isLoaded, geojson]);

  useEffect(() => {
    if (!map || !isLoaded || !map.getLayer(SELECTED_RING_LAYER_ID)) return;
    map.setFilter(SELECTED_RING_LAYER_ID, [
      "all",
      ["!", ["has", "point_count"]],
      ["==", ["get", "id"], activeSelectedId],
    ]);
  }, [map, isLoaded, activeSelectedId]);

  if (!hoveredCountry) return null;

  return createPortal(
    <div className="pointer-events-none p-2.5 bg-slate-950/95 text-white border border-slate-800 rounded-xl shadow-xl">
      <div className="flex items-center gap-2.5 min-w-[200px]">
        <img
          src={hoveredCountry.imageUrl}
          alt={hoveredCountry.nameEn}
          className="size-12 rounded-lg object-cover border border-slate-700 shrink-0"
        />
        <div>
          <span
            className={`font-mono inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded ${getRiskBadgeStyle(
              hoveredCountry.riskLevel,
            )}`}
          >
            L{hoveredCountry.riskLevel} •{" "}
            {getRiskLabel(hoveredCountry.riskCategory, isId)}
          </span>
          <p className="font-bold text-xs mt-1">
            {isId ? hoveredCountry.nameId : hoveredCountry.nameEn} (
            {isId ? hoveredCountry.nameEn : hoveredCountry.nameId})
          </p>
          <p className="text-[10px] text-slate-300">
            {isId ? "Ibu Kota" : "Capital"}: {hoveredCountry.capital}
          </p>
        </div>
      </div>
    </div>,
    popupContainer,
  );
}
