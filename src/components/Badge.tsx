import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface BadgeProps {
  label: string;
  status: 'success' | 'warning' | 'error' | 'info';
  value?: string | number;
}

export const Badge: React.FC<BadgeProps> = ({ label, status, value }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'success':
        return '#4CAF50';
      case 'warning':
        return '#FF9800';
      case 'error':
        return '#F44336';
      case 'info':
      default:
        return '#2196F3';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'success':
        return '✓';
      case 'warning':
        return '⚠';
      case 'error':
        return '✗';
      case 'info':
      default:
        return 'ℹ';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: getStatusColor() }]}>
      <Text style={styles.icon}>{getStatusIcon()}</Text>
      <View style={styles.content}>
        <Text style={styles.label}>{label}</Text>
        {value !== undefined && (
          <Text style={styles.value}>{value}</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginHorizontal: 4,
    marginVertical: 2,
    minWidth: 120,
  },
  icon: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  content: {
    flex: 1,
  },
  label: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  value: {
    color: 'white',
    fontSize: 11,
    opacity: 0.9,
  },
});