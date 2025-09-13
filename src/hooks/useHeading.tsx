import { useState, useEffect } from 'react';
import { Magnetometer } from 'expo-sensors';
import { HEADING_TOLERANCE_DEG, SENSOR_INTERVAL_MS } from '../constants';

// Función para convertir valores del magnetómetro a heading
const toHeading = (x: number, y: number): number => {
  const deg = (Math.atan2(y, x) * 180) / Math.PI;
  return deg < 0 ? deg + 360 : deg;
};

// Función para validar si el heading apunta al Norte ±15°
const isNorthOk = (heading: number): boolean => {
  return heading <= HEADING_TOLERANCE_DEG || heading >= (360 - HEADING_TOLERANCE_DEG);
};

// Filtro pasa-bajos exponencial para suavizar lecturas
const lpf = (prev: number, curr: number, alpha: number = 0.2): number => {
  return prev + alpha * (curr - prev);
};

interface HeadingData {
  heading: number | null;
  isNorth: boolean;
  isAvailable: boolean;
  error: string | null;
}

export const useHeading = (): HeadingData => {
  const [heading, setHeading] = useState<number | null>(null);
  const [smoothedHeading, setSmoothedHeading] = useState<number | null>(null);
  const [isAvailable, setIsAvailable] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let subscription: any = null;

    const setupMagnetometer = async () => {
      try {
        // Verificar disponibilidad del magnetómetro
        const available = await Magnetometer.isAvailableAsync();
        if (!available) {
          setError('Magnetómetro no disponible en este dispositivo');
          setIsAvailable(false);
          return;
        }

        setIsAvailable(true);
        setError(null);

        // Configurar intervalo de actualización
        Magnetometer.setUpdateInterval(SENSOR_INTERVAL_MS);

        // Suscribirse a las lecturas del magnetómetro
        subscription = Magnetometer.addListener(({ x, y, z }) => {
          const currentHeading = toHeading(x, y);
          
          setHeading(currentHeading);
          
          // Aplicar suavizado
          setSmoothedHeading(prev => {
            if (prev === null) return currentHeading;
            
            // Manejar el caso especial del cruce por 0°/360°
            let diff = currentHeading - prev;
            if (diff > 180) diff -= 360;
            if (diff < -180) diff += 360;
            
            const smoothed = prev + diff * 0.2;
            return smoothed < 0 ? smoothed + 360 : smoothed >= 360 ? smoothed - 360 : smoothed;
          });
        });

      } catch (err) {
        setError('Error al inicializar magnetómetro: ' + (err as Error).message);
        setIsAvailable(false);
      }
    };

    setupMagnetometer();

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, []);

  const isNorth = smoothedHeading !== null ? isNorthOk(smoothedHeading) : false;

  return {
    heading: smoothedHeading,
    isNorth,
    isAvailable,
    error,
  };
};