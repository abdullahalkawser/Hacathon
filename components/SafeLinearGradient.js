// SafeLinearGradient.js
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

/**
 * SafeLinearGradient
 * Props:
 * - colors: array of colors for gradient
 * - style: custom style for container
 * - start: {x, y} gradient start point
 * - end: {x, y} gradient end point
 * - children: inner components
 */
const SafeLinearGradient = ({ colors = ['#10B981', '#059669'], style, start = { x: 0, y: 0 }, end = { x: 1, y: 1 }, children }) => {
  return (
    <LinearGradient colors={colors} start={start} end={end} style={[styles.container, style]}>
      {children}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default SafeLinearGradient;
