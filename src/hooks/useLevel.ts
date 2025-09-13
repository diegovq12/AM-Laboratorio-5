import { useState, useEffect } from 'react';
import { Accelerometer } from 'expo-sensors';
import { TILT_THRESHOLD_DEG, TILT_HOLD_MS, SENSOR_INTERVAL_MS } from '../constants';

// Función para calcular el tilt en grados - corregida para pantalla hacia arriba
const tiltDeg = (a: { x: number; y: number; z: number }): number => {
  // Calcular el ángulo desde la vertical (0° = perfectamente vertical)
  const tiltFromVertical = Math.atan2(Math.sqrt(a.x ** 2 + a.y ** 2), Math.abs(a.z)) * (180 / Math.PI);
  return tiltFromVertical;
};

// Filtro pasa-bajos exponencial para suavizar lecturas
const lpf = (prev: number, curr: number, alpha: number = 0.2): number => {
  return prev + alpha * (curr - prev);
};

interface LevelData {
  tilt: number | null;
  isLevel: boolean;
  isStable: boolean;
  isAvailable: boolean;
  error: string | null;
  stableProgress: number; // 0-1, progreso hacia los 2 segundos
}

export const useLevel = (): LevelData => {
  const [tilt, setTilt] = useState<number | null>(null);
  const [smoothedTilt, setSmoothedTilt] = useState<number | null>(null);
  const [isAvailable, setIsAvailable] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [levelTimestamps, setLevelTimestamps] = useState<number[]>([]);

  useEffect(() => {
    let subscription: any = null;

    const setupAccelerometer = async () => {
      try {
        // Verificar disponibilidad del acelerómetro
        const available = await Accelerometer.isAvailableAsync();
        if (!available) {
          setError('Acelerómetro no disponible en este dispositivo');
          setIsAvailable(false);
          return;
        }

        setIsAvailable(true);
        setError(null);

        // Configurar intervalo de actualización
        Accelerometer.setUpdateInterval(SENSOR_INTERVAL_MS);

        // Suscribirse a las lecturas del acelerómetro
        subscription = Accelerometer.addListener((data) => {
          const currentTilt = tiltDeg(data);
          setTilt(currentTilt);

          // Aplicar suavizado más agresivo para mayor estabilidad
          setSmoothedTilt(prev => {
            if (prev === null) return currentTilt;
            return lpf(prev, currentTilt, 0.4); // Aumentado de 0.2 a 0.4 para respuesta más rápida
          });
        });

      } catch (err) {
        setError('Error al inicializar acelerómetro: ' + (err as Error).message);
        setIsAvailable(false);
      }
    };

    setupAccelerometer();

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, []);

  // Manejar la ventana temporal para validar estabilidad
  useEffect(() => {
    if (smoothedTilt === null) return;

    const now = Date.now();
    const isCurrentlyLevel = smoothedTilt < TILT_THRESHOLD_DEG;

    setLevelTimestamps(prev => {
      if (isCurrentlyLevel) {
        // Agregar timestamp actual si está nivelado
        const newTimestamps = [...prev, now];
        
        // Filtrar timestamps antiguos (mantener solo los últimos 2 segundos)
        return newTimestamps.filter(timestamp => now - timestamp <= TILT_HOLD_MS);
      } else {
        // Si no está nivelado, limpiar la ventana
        return [];
      }
    });
  }, [smoothedTilt]);

  const isLevel = smoothedTilt !== null && smoothedTilt < TILT_THRESHOLD_DEG;
  
  // Calcular si ha estado estable por 2 segundos
  const isStable = levelTimestamps.length > 0 && 
    (Date.now() - levelTimestamps[0]) >= TILT_HOLD_MS;

  // Calcular progreso hacia la estabilidad (0-1)
  const stableProgress = levelTimestamps.length > 0 
    ? Math.min((Date.now() - levelTimestamps[0]) / TILT_HOLD_MS, 1)
    : 0;

  return {
    tilt: smoothedTilt,
    isLevel,
    isStable,
    isAvailable,
    error,
    stableProgress,
  };
};