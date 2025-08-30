import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, ImageSourcePropType, ImageErrorEventData, NativeSyntheticEvent } from 'react-native';

interface ImageLogoProps {
  size?: 'small' | 'medium' | 'large';
  variant?: 'primary' | 'secondary';
  style?: any;
  source?: ImageSourcePropType;
}

const ImageLogo: React.FC<ImageLogoProps> = ({ 
  size = 'medium', 
  variant = 'primary',
  style,
  source
}) => {
  const [imageError, setImageError] = useState(false);

  const getFallbackContent = () => {
    if (variant === 'primary') {
      return '⚙️'; // TIT TECHNOCRATS gear logo
    } else {
      return '🎓'; // Academic cap for secondary
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'small':
        return { width: 24, height: 24, fontSize: 20 };
      case 'large':
        return { width: 64, height: 64, fontSize: 48 };
      default:
        return { width: 32, height: 32, fontSize: 32 };
    }
  };

  const handleImageError = (error: NativeSyntheticEvent<ImageErrorEventData>) => {
    console.log('Image failed to load:', error.nativeEvent.error);
    setImageError(true);
  };

  const sizeStyle = getSizeStyle();

  if (source && !imageError) {
    return (
      <View style={[styles.container, style]}>
        <Image
          source={source}
          style={[styles.image, sizeStyle]}
          onError={handleImageError}
          resizeMode="contain"
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.logoText, { fontSize: sizeStyle.fontSize }]}>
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
  image: {
    // Size will be set dynamically
  },
  logoText: {
    fontWeight: 'bold',
  },
});

export default ImageLogo; 