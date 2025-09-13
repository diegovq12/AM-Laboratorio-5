import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface CompassProps {
  heading: number | null;
  isNorth: boolean;
}

export const Compass: React.FC<CompassProps> = ({ heading, isNorth }) => {
  const getCompassColor = () => {
    return isNorth ? '#4CAF50' : '#F44336';
  };

  const getDirectionText = (degrees: number): string => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
  };

  const getRotation = () => {
    return heading !== null ? heading : 0;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Brújula</Text>
      
      {/* Círculo de la brújula */}
      <View style={styles.compassContainer}>
        <View style={styles.compassCircle}>
          {/* Marcas cardinales */}
          <Text style={[styles.cardinalMark, styles.northMark]}>N</Text>
          <Text style={[styles.cardinalMark, styles.eastMark]}>E</Text>
          <Text style={[styles.cardinalMark, styles.southMark]}>S</Text>
          <Text style={[styles.cardinalMark, styles.westMark]}>W</Text>
          
          {/* Aguja de la brújula */}
          <View 
            style={[
              styles.needle,
              { 
                transform: [{ rotate: `${getRotation()}deg` }],
                backgroundColor: getCompassColor()
              }
            ]}
          />
          
          {/* Centro de la brújula */}
          <View style={styles.center} />
        </View>
      </View>

      {/* Información del heading */}
      <View style={styles.info}>
        <Text style={[styles.headingText, { color: getCompassColor() }]}>
          {heading !== null ? `${heading.toFixed(0)}°` : '--°'}
        </Text>
        <Text style={styles.directionText}>
          {heading !== null ? getDirectionText(heading) : '--'}
        </Text>
        
        {isNorth && (
          <Text style={styles.statusText}>✓ Apuntando al Norte</Text>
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
  compassContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  compassCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
    borderWidth: 3,
    borderColor: 'white',
    backgroundColor: 'rgba(255,255,255,0.1)',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardinalMark: {
    position: 'absolute',
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  northMark: {
    top: 5,
  },
  eastMark: {
    right: 8,
  },
  southMark: {
    bottom: 5,
  },
  westMark: {
    left: 8,
  },
  needle: {
    position: 'absolute',
    width: 4,
    height: 40,
    borderRadius: 2,
    top: 10,
  },
  center: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'white',
    position: 'absolute',
  },
  info: {
    alignItems: 'center',
    marginTop: 12,
  },
  headingText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  directionText: {
    color: 'white',
    fontSize: 16,
    marginTop: 4,
  },
  statusText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },
});