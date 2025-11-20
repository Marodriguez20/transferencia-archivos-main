import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

const LoadingSkeleton = ({ style, ...props }) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[styles.skeleton, { opacity }, style]}
      {...props}
    />
  );
};

export const FileListSkeleton = () => (
  <View style={styles.container}>
    {[1, 2, 3, 4, 5].map((key) => (
      <View key={key} style={styles.listItem}>
        <LoadingSkeleton style={styles.icon} />
        <View style={styles.content}>
          <LoadingSkeleton style={styles.title} />
          <LoadingSkeleton style={styles.subtitle} />
        </View>
      </View>
    ))}
  </View>
);

export const FileGridSkeleton = () => (
  <View style={styles.gridContainer}>
    {[1, 2, 3, 4, 5, 6].map((key) => (
      <View key={key} style={styles.gridItem}>
        <LoadingSkeleton style={styles.gridIcon} />
        <LoadingSkeleton style={styles.gridTitle} />
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: colors.gray300,
    borderRadius: 4,
  },
  container: {
    padding: 16,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  title: {
    height: 16,
    width: '70%',
    marginBottom: 8,
    borderRadius: 4,
  },
  subtitle: {
    height: 12,
    width: '40%',
    borderRadius: 4,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
  },
  gridItem: {
    width: '33.33%',
    padding: 8,
    alignItems: 'center',
  },
  gridIcon: {
    width: 64,
    height: 64,
    borderRadius: 8,
    marginBottom: 8,
  },
  gridTitle: {
    height: 12,
    width: '80%',
    borderRadius: 4,
  },
});

export default LoadingSkeleton;
