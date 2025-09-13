import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface BubbleLevelProps {
  tilt: number | null;
  isLevel: boolean;
  isStable: boolean;
  stableProgress: number;
}

export const BubbleLevel: React.FC<BubbleLevelProps> = ({ 
  tilt, 
  isLevel, 
  isStable, 
  stableProgress 
}) => {
  const getBubbleColor = () => {
    if (isStable) return '#4CAF50'; // Verde si está estable
    if (isLevel) return '#FF9800'; // Naranja si está nivelado pero no estable
    return '#F44336'; // Rojo si no está nivelado
  };

  const getBubblePosition = () => {
    if (tilt === null) return 0;
    // Limitar el movimiento de la burbuja
    const maxOffset = 30;
    const offset = Math.min(Math.max(tilt * 3, -maxOffset), maxOffset);
    return offset;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nivel</Text>
      
      {/* Contenedor del nivel */}
      <View style={styles.levelContainer}>
        <View style={styles.levelTrack}>
          {/* Marcas de referencia */}
          <View style={[styles.mark, styles.centerMark]} />
          <View style={[styles.mark, styles.leftMark]} />
          <View style={[styles.mark, styles.rightMark]} />
          
          {/* Burbuja */}
          <View 
            style={[
              styles.bubble, 
              { 
                backgroundColor: getBubbleColor(),
                transform: [{ translateX: getBubblePosition() }]
              }
            ]} 
          />
        </View>
      </View>

      {/* Información de estado */}
      <View style={styles.info}>
        <Text style={styles.tiltText}>
          {tilt !== null ? `${tilt.toFixed(1)}°` : '--°'}
        </Text>
        
        {/* Barra de progreso para estabilidad */}
        {isLevel && !isStable && (
          <View style={styles.progressContainer}>
            <View style={styles.progressTrack}>
              <View 
                style={[
                  styles.progressBar, 
                  { width: `${stableProgress * 100}%` }
                ]} 
              />
            </View>
            <Text style={styles.progressText}>
              {((stableProgress * 1000) / 1000).toFixed(1)}s / 1.0s
            </Text>
          </View>
        )}
        
        {isStable && (
          <Text style={styles.statusText}>✓ Nivelado Estable</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 12,
    margin: 8,
  },
  title: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  levelContainer: {
    width: 200,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  levelTrack: {
    width: '100%',
    height: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bubble: {
    width: 16,
    height: 16,
    borderRadius: 8,
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  mark: {
    position: 'absolute',
    width: 2,
    height: 24,
    backgroundColor: 'white',
  },
  centerMark: {
    left: '50%',
    marginLeft: -1,
  },
  leftMark: {
    left: '25%',
  },
  rightMark: {
    right: '25%',
  },
  info: {
    alignItems: 'center',
    marginTop: 12,
  },
  tiltText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  progressContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  progressTrack: {
    width: 120,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FF9800',
    borderRadius: 2,
  },
  progressText: {
    color: 'white',
    fontSize: 12,
    marginTop: 4,
  },
  statusText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },
});