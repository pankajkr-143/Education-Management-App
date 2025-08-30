import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, ImageErrorEventData, NativeSyntheticEvent } from 'react-native';

interface AppLogoProps {
  size?: 'tiny' | 'small' | 'medium' | 'large' | 'xlarge';
  variant?: 'primary' | 'secondary' | 'white' | 'dark';
  style?: any;
  showText?: boolean;
}

const AppLogo: React.FC<AppLogoProps> = ({ 
  size = 'medium', 
  variant = 'primary',
  style,
  showText = false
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
      case 'dark':
        return '⚙️'; // Dark gear for light backgrounds
      default:
        return '⚙️';
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'tiny':
        return { width: 32, height: 32, fontSize: 16 };
      case 'small':
        return { width: 48, height: 48, fontSize: 20 };
      case 'large':
        return { width: 80, height: 80, fontSize: 48 };
      case 'xlarge':
        return { width: 120, height: 120, fontSize: 64 };
      default:
        return { width: 64, height: 64, fontSize: 32 };
    }
  };

  const getColorStyle = () => {
    switch (variant) {
      case 'white':
        return { color: '#ffffff' };
      case 'dark':
        return { color: '#333333' };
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
        {showText && (
          <Text style={[styles.logoText, colorStyle, { fontSize: sizeStyle.fontSize * 0.4 }]}>
            TIT TECHNOCRATS
          </Text>
        )}
      </View>
    );
  }

  // Fallback to text logo if image fails to load
  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.logoText, sizeStyle, colorStyle]}>
        {getFallbackContent()}
      </Text>
      {showText && (
        <Text style={[styles.logoText, colorStyle, { fontSize: sizeStyle.fontSize * 0.4 }]}>
          TIT TECHNOCRATS
        </Text>
      )}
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
    textAlign: 'center',
  },
});

export default AppLogo; 