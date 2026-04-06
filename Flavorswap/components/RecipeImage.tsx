import React from 'react';
import { Image, View, StyleSheet } from 'react-native';

// 菜谱卡片图片组件
export function RecipeImage({ imageUrl, style }) {
  return (
    <Image
      source={{ uri: imageUrl }}
      style={[styles.image, style]}
      resizeMode="cover"
    />
  );
}

// 带占位符的图片组件
export function RecipeImageWithPlaceholder({ imageUrl, style }) {
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);

  return (
    <View style={[styles.container, style]}>
      {loading && !error && (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>🍽️</Text>
        </View>
      )}
      {error && (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>❌</Text>
        </View>
      )}
      <Image
        source={{ uri: imageUrl }}
        style={styles.image}
        resizeMode="cover"
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        onError={() => {
          setLoading(false);
          setError(true);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 48,
  },
});
