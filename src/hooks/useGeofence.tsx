import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { GEOFENCE_RADIUS_M } from '../constants';

// Función para calcular distancia usando Haversine
const haversine = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371000; // Radio de la Tierra en metros
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2)**2 +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLon/2)**2;
  return 2 * R * Math.asin(Math.sqrt(a));
};

// Función para crear un objetivo cerca de la posición inicial
const offsetMeters = (lat: number, lon: number, dNorth: number, dEast: number) => {
  const dLat = dNorth / 111111;
  const dLon = dEast / (111111 * Math.cos(lat * Math.PI/180));
  return { lat: lat + dLat, lon: lon + dLon };
};

interface GeofenceData {
  currentLocation: Location.LocationObject | null;
  targetLocation: { lat: number; lon: number } | null;
  distance: number | null;
  inRange: boolean;
  hasPermission: boolean;
  error: string | null;
}

export const useGeofence = (): GeofenceData => {
  const [currentLocation, setCurrentLocation] = useState<Location.LocationObject | null>(null);
  const [targetLocation, setTargetLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let locationSubscription: Location.LocationSubscription | null = null;

    const setupLocation = async () => {
      try {
        // Solicitar permisos
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setError('Permiso de ubicación denegado');
          setHasPermission(false);
          return;
        }

        setHasPermission(true);
        setError(null);

        // Obtener ubicación inicial
        const initialLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        setCurrentLocation(initialLocation);

        // Usar la ubicación actual como objetivo
        const target = {
          lat: initialLocation.coords.latitude,
          lon: initialLocation.coords.longitude
        };
        setTargetLocation(target);

        // Suscribirse a cambios de ubicación
        locationSubscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 1000,
            distanceInterval: 1,
          },
          (location) => {
            setCurrentLocation(location);
          }
        );

      } catch (err) {
        setError('Error al obtener ubicación: ' + (err as Error).message);
      }
    };

    setupLocation();

    return () => {
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, []);

  // Calcular distancia cuando cambie la ubicación
  useEffect(() => {
    if (currentLocation && targetLocation) {
      const dist = haversine(
        currentLocation.coords.latitude,
        currentLocation.coords.longitude,
        targetLocation.lat,
        targetLocation.lon
      );
      setDistance(dist);
    }
  }, [currentLocation, targetLocation]);

  // Siempre permitir si la distancia es muy pequeña (variaciones normales de GPS)
  const inRange = distance !== null && (distance <= GEOFENCE_RADIUS_M || distance < 10);

  return {
    currentLocation,
    targetLocation,
    distance,
    inRange,
    hasPermission,
    error,
  };
};