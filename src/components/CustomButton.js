import React from 'react';
import { StyleSheet, TouchableOpacity, Text } from 'react-native';

export default function CustomButton({ title, onPress, type = 'primary', style }) {
  const isPrimary = type === 'primary';
  
  return (
    <TouchableOpacity 
      onPress={onPress} 
      style={[
        styles.button, 
        isPrimary ? styles.primary : styles.secondary,
        style
      ]}
    >
      <Text style={[
        styles.text,
        isPrimary ? styles.primaryText : styles.secondaryText
      ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  primary: {
    backgroundColor: '#CCFF00',
  },
  secondary: {
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#333333',
  },
  text: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  primaryText: {
    color: '#000000',
  },
  secondaryText: {
    color: '#FFFFFF',
  },
});
