import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getFileIcon, getFileColor, getFileExtension } from '../utils/fileUtils';

const FileIcon = ({ filename, size = 48 }) => {
  const icon = getFileIcon(filename);
  const color = getFileColor(filename);
  const extension = getFileExtension(filename).toUpperCase();
  
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View style={[styles.iconBackground, { 
        backgroundColor: color + '18',
        borderRadius: size * 0.25,
        shadowColor: color,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 2,
      }]}>
        <Text style={[styles.icon, { fontSize: size * 0.5 }]}>
          {icon}
        </Text>
      </View>
      {extension && (
        <View style={[styles.badge, { 
          backgroundColor: color,
          borderRadius: size * 0.12,
          minWidth: size * 0.5,
        }]}>
          <Text style={[styles.badgeText, { fontSize: size * 0.18 }]} numberOfLines={1}>
            {extension.length > 4 ? extension.substring(0, 3) : extension}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBackground: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  icon: {
    textAlign: 'center',
  },
  badge: {
    position: 'absolute',
    bottom: -6,
    right: -6,
    paddingHorizontal: 6,
    paddingVertical: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  badgeText: {
    color: '#FFFFFF',
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
});

export default FileIcon;
