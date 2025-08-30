import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, ImageErrorEventData, NativeSyntheticEvent } from 'react-native';

interface TITLogoProps {
  size?: 'small' | 'medium' | 'large';
  variant?: 'primary' | 'secondary' | 'white';
  style?: any;
}

const TITLogo: React.FC<TITLogoProps> = ({ 
  size = 'medium', 
  variant = 'primary',
  style 
}) => {
  const [imageError, setImageError] = useState(false);

  const getFallbackContent = () => {
    switch (variant) {
      case 'primary':
        return '⚙️'; // TIT TECHNOCRATS gear logo
      case 'secondary':
        return '🎓'; // Academic cap
      case 'white':
        return '⚙️'; // White gear for dark backgrounds
      default:
        return '⚙️';
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'small':
        return { fontSize: 20, width: 24, height: 24 };
      case 'large':
        return { fontSize: 48, width: 64, height: 64 };
      default:
        return { fontSize: 32, width: 32, height: 32 };
    }
  };

  const getColorStyle = () => {
    switch (variant) {
      case 'white':
        return { color: '#ffffff' };
      default:
        return { color: '#d32f2f' };
    }
  };

  const handleImageError = (error: NativeSyntheticEvent<ImageErrorEventData>) => {
    console.log('Logo image failed to load:', error.nativeEvent.error);
    setImageError(true);
  };

  const sizeStyle = getSizeStyle();
  const colorStyle = getColorStyle();

  // Try to use the actual logo image first
  if (!imageError) {
    return (
      <View style={[styles.container, style]}>
        <Image
          source={require('../../assets/images/logo.jpg')}
          style={[styles.logoImage, sizeStyle]}
          onError={handleImageError}
          resizeMode="contain"
        />
      </View>
    );
  }

  // Fallback to text logo if image fails to load
  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.logoText, sizeStyle, colorStyle]}>
        {getFallbackContent()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoImage: {
    // Size will be set dynamically via sizeStyle
  },
  logoText: {
    fontWeight: 'bold',
  },
});

export default TITLogo; 