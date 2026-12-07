import React, { useEffect, useRef, useState } from 'react';
import { Compass, ExternalLink, MapPin } from 'lucide-react';
import 'maplibre-gl/dist/maplibre-gl.css';
import { localizedText } from './accommodationDataAdapter';

const OPENFREEMAP_BRIGHT_STYLE = 'https://tiles.openfreemap.org/styles/bright';
const HOTEL_FOCUS_ZOOM = 13.8;
const NEARBY_FOCUS_ZOOM = 14.8;
const FAR_DISTANCE_THRESHOLD_KM = 2.5;

function prefersReducedMotion() {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
}

function haversineDistanceKm(a, b) {
  if (!a || !b) return 0;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/**
 * Applies subtle modern Google Maps-inspired polish to OpenFreeMap Bright vector layers
 * (sky-aqua water, soft mint parks, warm neutral buildings, crisp label contrast).
 */
function refineBrightMapStyle(map) {
  const style = map.getStyle();
  if (!style || !Array.isArray(style.layers)) return;

  for (const layer of style.layers) {
    const id = layer.id || '';
    try {
      if (layer.type === 'fill' && /^water($|_|-)/.test(id)) {
        map.setPaintProperty(id, 'fill-color', '#A3D9F5');
      } else if (layer.type === 'fill' && /(park|grass|wood|forest|garden)/.test(id)) {
        map.setPaintProperty(id, 'fill-color', '#CBEAD0');
      } else if (layer.type === 'fill' && /^building/.test(id)) {
        map.setPaintProperty(id, 'fill-color', '#E9E6E0');
      } else if (layer.type === 'symbol' && /(place_|label_|road_.*name|water_name)/.test(id)) {
        map.setPaintProperty(id, 'text-halo-color', 'rgba(255, 255, 255, 0.94)');
        map.setPaintProperty(id, 'text-halo-width', 1.4);
      }
    } catch {
      // Ignore layers whose paint properties are expression-locked or unsupported
    }
  }
}

/**
 * Free Modern Vector Map (MapLibre GL + OpenFreeMap) for Accommodation Section 05 (ACC-WEB-09).
 * - Single persistent MapLibre instance for the entire lifetime of Section 05 (zero reload/flicker).
 * - Smooth camera choreography: `easeTo()` for near places (<= 2.5km), `flyTo()` for far places (> 2.5km)
 *   with natural zoom-out/glide/zoom-in in 800–1500ms, rapid-click interruption via `map.stop()`,
 *   and `prefers-reduced-motion` support via `jumpTo()`.
 * - Prominent hotel marker + numbered nearby place markers synced with the 40% info panel.
 * - Mandatory attribution preserved + graceful error fallback if tiles fail to load.
 */
export default function AccommodationLocationMap({
  hotelName,
  districtText,
  addressText,
  coordinates,
  nearbyPlaces = [],
  selectedPlaceId = null,
  onSelectPlace,
  mapHref,
  locale = 'ko',
}) {
  const isKo = locale === 'ko';
  const containerRef = useRef(null);
  const maplibreglRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const hasMountedCameraRef = useRef(false);
  const onSelectRef = useRef(onSelectPlace);
  const initialCoordsRef = useRef(coordinates);
  const [mapFailed, setMapFailed] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [recenterNonce, setRecenterNonce] = useState(0);

  onSelectRef.current = onSelectPlace;
  if (!initialCoordsRef.current && coordinates) {
    initialCoordsRef.current = coordinates;
  }

  const hasCoords = Boolean(
    coordinates && Number.isFinite(coordinates.lat) && Number.isFinite(coordinates.lng),
  );

  // 1. Initialize ONE persistent MapLibre instance for the entire lifetime of Section 05
  useEffect(() => {
    if (!hasCoords || !containerRef.current || mapRef.current) return undefined;

    let cancelled = false;
    let mapInstance = null;
    let resizeObserver = null;
    let tileFailureCount = 0;
    const startCoords = initialCoordsRef.current ?? coordinates;

    setMapFailed(false);
    setMapReady(false);

    Promise.all([
      import('maplibre-gl'),
      import('maplibre-gl/dist/maplibre-gl-worker.mjs?url'),
    ])
      .then(([maplibreglMod, workerUrlMod]) => {
        if (cancelled || !containerRef.current || mapRef.current) return;
        const maplibregl = maplibreglMod.default ?? maplibreglMod;
        if (workerUrlMod?.default && typeof maplibregl.setWorkerUrl === 'function') {
          maplibregl.setWorkerUrl(workerUrlMod.default);
        }
        maplibreglRef.current = maplibregl;

        try {
          mapInstance = new maplibregl.Map({
            container: containerRef.current,
            style: OPENFREEMAP_BRIGHT_STYLE,
            center: [startCoords.lng, startCoords.lat],
            zoom: HOTEL_FOCUS_ZOOM,
            pitch: 0,
            bearing: 0,
            dragRotate: false,
            pitchWithRotate: false,
            touchPitch: false,
            attributionControl: true,
          });
        } catch {
          setMapFailed(true);
          return;
        }

        mapRef.current = mapInstance;

        mapInstance.on('style.load', () => {
          if (!cancelled) refineBrightMapStyle(mapInstance);
        });

        if (maplibregl.NavigationControl) {
          mapInstance.addControl(
            new maplibregl.NavigationControl({ showCompass: false }),
            'top-right',
          );
        }

        mapInstance.on('error', (event) => {
          // Only trigger fallback if core style fails to load or repeated tile errors occur before load
          const status = event?.error?.status;
          const message = String(event?.error?.message || '');
          if (!mapInstance.loaded() && (status >= 400 || /Failed to fetch|NetworkError/i.test(message))) {
            tileFailureCount += 1;
            if (tileFailureCount >= 3 && !cancelled) {
              setMapFailed(true);
            }
          }
        });

        mapInstance.on('load', () => {
          if (cancelled) return;
          setMapReady(true);
        });

        if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
          resizeObserver = new ResizeObserver(() => {
            mapInstance?.resize();
          });
          resizeObserver.observe(containerRef.current);
        }
      })
      .catch(() => {
        if (!cancelled) setMapFailed(true);
      });

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      markersRef.current.forEach((item) => item.marker?.remove());
      markersRef.current = [];
      if (mapInstance) {
        mapInstance.remove();
      }
      mapRef.current = null;
      maplibreglRef.current = null;
      hasMountedCameraRef.current = false;
    };
    // Intentionally scoped to map availability only so the map instance is NEVER recreated
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasCoords]);

  // 2. Sync Hotel & Nearby Place markers on the SAME persistent MapLibre instance
  useEffect(() => {
    const map = mapRef.current;
    const maplibregl = maplibreglRef.current;
    if (!mapReady || !map || !maplibregl || !hasCoords) return undefined;

    markersRef.current.forEach((item) => item.marker?.remove());
    markersRef.current = [];

    // Prominent Hotel Marker
    const hotelEl = document.createElement('button');
    hotelEl.type = 'button';
    hotelEl.className = `sig-s05-marker-hotel${!selectedPlaceId ? ' is-active' : ''}`;
    hotelEl.setAttribute('aria-label', hotelName || (isKo ? '숙소 위치' : 'Vị trí khách sạn'));
    hotelEl.innerHTML = `
      <span class="sig-s05-marker-hotel-label"></span>
      <span class="sig-s05-marker-hotel-pin" aria-hidden="true">
        <span class="sig-s05-marker-hotel-core"></span>
      </span>
    `;
    const labelSpan = hotelEl.querySelector('.sig-s05-marker-hotel-label');
    if (labelSpan) labelSpan.textContent = hotelName;
    hotelEl.addEventListener('click', (e) => {
      e.stopPropagation();
      onSelectRef.current?.(null);
      setRecenterNonce((n) => n + 1);
    });

    const hotelMarker = new maplibregl.Marker({ element: hotelEl, anchor: 'bottom' })
      .setLngLat([coordinates.lng, coordinates.lat])
      .addTo(map);

    const nextMarkers = [{ id: '__hotel__', marker: hotelMarker, el: hotelEl }];

    // Numbered Nearby Place Markers (only those with verified coordinates)
    nearbyPlaces.forEach((place, idx) => {
      if (!place.coordinates) return;
      const pinEl = document.createElement('button');
      pinEl.type = 'button';
      pinEl.className = `sig-s05-marker-nearby${selectedPlaceId === place.id ? ' is-active' : ''}`;
      const placeTitle = localizedText(place.name, locale);
      pinEl.setAttribute('aria-label', placeTitle);
      pinEl.innerHTML = `
        <span class="sig-s05-marker-nearby-dot">${idx + 1}</span>
        <span class="sig-s05-marker-nearby-tip"></span>
      `;
      const tipSpan = pinEl.querySelector('.sig-s05-marker-nearby-tip');
      if (tipSpan) tipSpan.textContent = placeTitle;
      pinEl.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelectRef.current?.(place.id);
      });

      const marker = new maplibregl.Marker({ element: pinEl, anchor: 'center' })
        .setLngLat([place.coordinates.lng, place.coordinates.lat])
        .addTo(map);

      nextMarkers.push({ id: place.id, marker, el: pinEl });
    });

    markersRef.current = nextMarkers;

    return () => {
      markersRef.current.forEach((item) => item.marker?.remove());
      markersRef.current = [];
    };
    // Note: selectedPlaceId is handled in Effect 3 without recreating markers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapReady, hasCoords, coordinates?.lat, coordinates?.lng, hotelName, locale, nearbyPlaces, isKo]);

  // 3. Smooth Camera Transition (`easeTo` for near, `flyTo` for far, `jumpTo` for reduced motion)
  useEffect(() => {
    const map = mapRef.current;
    markersRef.current.forEach(({ id, el }) => {
      if (id === '__hotel__') {
        el.classList.toggle('is-active', !selectedPlaceId);
      } else {
        el.classList.toggle('is-active', id === selectedPlaceId);
      }
    });

    if (!mapReady || !map || !hasCoords) return;

    if (!hasMountedCameraRef.current) {
      hasMountedCameraRef.current = true;
      return;
    }

    const selected = selectedPlaceId ? nearbyPlaces.find((p) => p.id === selectedPlaceId) : null;
    const target = selected?.coordinates ?? coordinates;
    const targetZoom = selected?.coordinates ? NEARBY_FOCUS_ZOOM : HOTEL_FOCUS_ZOOM;

    // Cancel any active animation cleanly so rapid clicks resume from the live camera state
    map.stop();

    if (prefersReducedMotion()) {
      map.jumpTo({
        center: [target.lng, target.lat],
        zoom: targetZoom,
      });
      return;
    }

    const currentCenter = map.getCenter();
    const distKm = haversineDistanceKm(
      { lat: currentCenter.lat, lng: currentCenter.lng },
      target,
    );

    if (distKm <= FAR_DISTANCE_THRESHOLD_KM) {
      map.easeTo({
        center: [target.lng, target.lat],
        zoom: targetZoom,
        duration: 900,
        easing: easeInOutCubic,
      });
    } else {
      const duration = Math.round(Math.min(1450, Math.max(1050, 1000 + distKm * 22)));
      map.flyTo({
        center: [target.lng, target.lat],
        zoom: targetZoom,
        curve: 1.35,
        duration,
        easing: easeInOutCubic,
      });
    }
  }, [mapReady, selectedPlaceId, recenterNonce, hasCoords, coordinates?.lat, coordinates?.lng, nearbyPlaces]);

  const handleRecenter = () => {
    onSelectPlace?.(null);
    setRecenterNonce((n) => n + 1);
  };

  if (!hasCoords || mapFailed) {
    return (
      <div className="sig-s05-map-fallback" role="region" aria-label={isKo ? '위치 안내' : 'Thông tin vị trí'}>
        <div className="sig-s05-fallback-inner">
          <span className="sig-s05-fallback-pin" aria-hidden="true">
            <MapPin size={22} strokeWidth={1.75} />
          </span>
          {districtText && <span className="sig-s05-fallback-district">{districtText}</span>}
          <strong className="sig-s05-fallback-name">{hotelName}</strong>
          {addressText && <p className="sig-s05-fallback-addr">{addressText}</p>}
          {mapHref && (
            <a href={mapHref} target="_blank" rel="noopener noreferrer" className="sig-s05-fallback-link">
              <span>{isKo ? 'Google 지도에서 위치 확인' : 'Xem vị trí trên Google Maps'}</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="sig-s05-map-shell" data-map-provider="maplibre-openfreemap" data-ready={mapReady ? 'true' : 'false'}>
      <div
        ref={containerRef}
        className="sig-s05-map-canvas"
        role="region"
        aria-label={isKo ? `${hotelName} 위치 지도` : `Bản đồ vị trí ${hotelName}`}
      />
      <button
        type="button"
        className="sig-s05-recenter-btn"
        onClick={handleRecenter}
        aria-label={isKo ? '숙소 위치로 이동' : 'Về vị trí khách sạn'}
      >
        <Compass size={14} aria-hidden="true" />
        <span>{isKo ? '숙소 위치' : 'Vị trí khách sạn'}</span>
      </button>
    </div>
  );
}
