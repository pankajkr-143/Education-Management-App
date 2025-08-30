import React from 'react';
import { View, Text, StyleSheet, Image, ImageSourcePropType } from 'react-native';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  variant?: 'primary' | 'secondary';
  style?: any;
}

const Logo: React.FC<LogoProps> = ({ 
  size = 'medium', 
  variant = 'primary',
  style 
}) => {
  // For now, we'll use a styled text as logo
  // In production, you would replace this with actual image
  const getLogoContent = () => {
    if (variant === 'primary') {
      return '⚙️'; // TIT TECHNOCRATS gear logo
    } else {
      return '🎓'; // Academic cap for secondary
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'small':
        return styles.small;
      case 'large':
        return styles.large;
      default:
        return styles.medium;
    }
  };

  return (
    <View style={[styles.container, getSizeStyle(), style]}>
      <Text style={[styles.logoText, getSizeStyle()]}>
        {getLogoContent()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontWeight: 'bold',
  },
  small: {
    fontSize: 20,
  },
  medium: {
    fontSize: 32,
  },
  large: {
    fontSize: 48,
  },
});

export default Logo; 