
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, StyleSheet, Alert, TouchableOpacity, ActivityIndicator, Linking, StatusBar, Animated } from 'react-native';
import { API_URL } from '../../constants/Api';
import FileIcon from '../components/FileIcon';
import ConnectionStatus from '../components/ConnectionStatus';
import { FileListSkeleton, FileGridSkeleton } from '../components/LoadingSkeleton';
import { formatFileSize, formatDate, filterFiles, sortFiles } from '../utils/fileUtils';
import { colors } from '../theme/colors';
import { fetchFiles as apiFetchFiles, deleteFile } from '../services/api';

const FilesScreen = ({ navigation }) => {
  const [files, setFiles] = useState([]);
  const [filteredFiles, setFilteredFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [viewMode, setViewMode] = useState('list'); // 'list' o 'grid'

  useEffect(() => {
    fetchFiles();
  }, []);

  useEffect(() => {
    // Aplicar filtros y ordenamiento
    let result = filterFiles(files, searchQuery);
    result = sortFiles(result, sortBy, sortOrder);
    setFilteredFiles(result);
  }, [files, searchQuery, sortBy, sortOrder]);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const result = await apiFetchFiles();
      
      if (result.success) {
        setFiles(result.data);
      } else {
        Alert.alert(
          'Error de conexión',
          result.error || 'No se pudieron cargar los archivos',
          [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Reintentar', onPress: fetchFiles },
          ]
        );
      }
    } catch (error) {
      Alert.alert(
        'Error inesperado',
        'Ocurrió un error al cargar los archivos',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Reintentar', onPress: fetchFiles },
        ]
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchFiles();
  };

  const handleDownload = async (file) => {
    try {
      const url = `${API_URL}${file.url}`;
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'No se puede abrir el enlace');
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo descargar el archivo');
    }
  };

  const handleDelete = async (filename) => {
    Alert.alert(
      'Eliminar archivo',
      `¿Estás seguro de eliminar "${filename}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await deleteFile(filename);
              
              if (result.success) {
                Alert.alert('Éxito', 'Archivo eliminado');
                fetchFiles();
              } else {
                Alert.alert(
                  'Error',
                  result.error || 'No se pudo eliminar el archivo',
                  [
                    { text: 'Cancelar', style: 'cancel' },
                    { text: 'Reintentar', onPress: () => handleDelete(filename) },
                  ]
                );
              }
            } catch (error) {
              Alert.alert('Error', 'Ocurrió un error inesperado');
            }
          },
        },
      ]
    );
  };

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  };

  const changeSortBy = (newSortBy) => {
    if (sortBy === newSortBy) {
      toggleSortOrder();
    } else {
      setSortBy(newSortBy);
      setSortOrder('asc');
    }
  };

  const getTotalSize = () => {
    const total = files.reduce((acc, file) => acc + file.size, 0);
    return formatFileSize(total);
  };

  const renderListItem = ({ item }) => {
    const scaleAnim = new Animated.Value(1);
    
    const handlePressIn = () => {
      Animated.spring(scaleAnim, {
        toValue: 0.97,
        useNativeDriver: true,
      }).start();
    };
    
    const handlePressOut = () => {
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }).start();
    };
    
    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity 
          style={styles.listItem}
          onPress={() => handleDownload(item)}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={1}
        >
          <View style={styles.listItemIconContainer}>
            <FileIcon filename={item.name} size={48} />
          </View>
          <View style={styles.listItemInfo}>
            <Text style={styles.listItemName} numberOfLines={1}>{item.name}</Text>
            <View style={styles.listItemMeta}>
              <View style={styles.metaBadge}>
                <Text style={styles.listItemSize}>{formatFileSize(item.size)}</Text>
              </View>
              <Text style={styles.listItemDot}> • </Text>
              <Text style={styles.listItemDate}>{formatDate(item.uploadDate)}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.deleteIconButton}
            onPress={(e) => {
              e.stopPropagation();
              handleDelete(item.name);
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <View style={styles.deleteIconContainer}>
              <Text style={styles.deleteIcon}>🗑️</Text>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderGridItem = ({ item }) => {
    const scaleAnim = new Animated.Value(1);
    
    const handlePressIn = () => {
      Animated.spring(scaleAnim, {
        toValue: 0.95,
        useNativeDriver: true,
      }).start();
    };
    
    const handlePressOut = () => {
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }).start();
    };
    
    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity 
          style={styles.gridItem}
          onPress={() => handleDownload(item)}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={1}
        >
          <View style={styles.gridItemContent}>
            <View style={styles.gridItemIcon}>
              <FileIcon filename={item.name} size={72} />
              <TouchableOpacity
                style={styles.gridDeleteButton}
                onPress={(e) => {
                  e.stopPropagation();
                  handleDelete(item.name);
                }}
                hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
              >
                <Text style={styles.gridDeleteIcon}>×</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.gridItemName} numberOfLines={2}>{item.name}</Text>
            <Text style={styles.gridItemSize}>{formatFileSize(item.size)}</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  if (loading && files.length === 0) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
        <ConnectionStatus />
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.headerTitle}>Archivos Compartidos</Text>
          </View>
        </View>
        {viewMode === 'list' ? <FileListSkeleton /> : <FileGridSkeleton />}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <ConnectionStatus />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Archivos Compartidos</Text>
          <TouchableOpacity 
            style={styles.uploadButton}
            onPress={() => navigation.navigate('Upload')}
          >
            <Text style={styles.uploadButtonIcon}>📤</Text>
            <Text style={styles.uploadButtonText}>Subir</Text>
          </TouchableOpacity>
        </View>
        
        {files.length > 0 && (
          <Text style={styles.headerSubtitle}>
            {files.length} archivo{files.length !== 1 ? 's' : ''} • {getTotalSize()}
          </Text>
        )}
      </View>

      {/* Barra de búsqueda */}
      {files.length > 0 && (
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar archivos..."
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearIcon}>×</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Barra de herramientas */}
      {files.length > 0 && (
        <View style={styles.toolbar}>
          <View style={styles.sortOptions}>
            <TouchableOpacity 
              style={[styles.sortButton, sortBy === 'name' && styles.sortButtonActive]}
              onPress={() => changeSortBy('name')}
            >
              <Text style={[styles.sortButtonText, sortBy === 'name' && styles.sortButtonTextActive]}>
                Nombre {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.sortButton, sortBy === 'date' && styles.sortButtonActive]}
              onPress={() => changeSortBy('date')}
            >
              <Text style={[styles.sortButtonText, sortBy === 'date' && styles.sortButtonTextActive]}>
                Fecha {sortBy === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.sortButton, sortBy === 'size' && styles.sortButtonActive]}
              onPress={() => changeSortBy('size')}
            >
              <Text style={[styles.sortButtonText, sortBy === 'size' && styles.sortButtonTextActive]}>
                Tamaño {sortBy === 'size' && (sortOrder === 'asc' ? '↑' : '↓')}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.viewToggle}>
            <TouchableOpacity 
              style={[styles.viewButton, viewMode === 'list' && styles.viewButtonActive]}
              onPress={() => setViewMode('list')}
            >
              <Text style={styles.viewButtonIcon}>☰</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.viewButton, viewMode === 'grid' && styles.viewButtonActive]}
              onPress={() => setViewMode('grid')}
            >
              <Text style={styles.viewButtonIcon}>▦</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      
      {/* Lista/Grid de archivos */}
      {files.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📁</Text>
          <Text style={styles.emptyTitle}>No hay archivos</Text>
          <Text style={styles.emptyText}>Comienza subiendo tu primer archivo</Text>
          <TouchableOpacity 
            style={styles.emptyButton}
            onPress={() => navigation.navigate('Upload')}
          >
            <Text style={styles.emptyButtonText}>Subir archivo</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredFiles}
          keyExtractor={(item) => item.name}
          renderItem={viewMode === 'list' ? renderListItem : renderGridItem}
          numColumns={viewMode === 'grid' ? 2 : 1}
          key={viewMode} // Fuerza re-render cuando cambia el modo
          columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : null}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptySearchContainer}>
              <Text style={styles.emptySearchText}>
                No se encontraron archivos con "{searchQuery}"
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundSecondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  
  // Header
  header: {
    backgroundColor: colors.background,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -1,
  },
  headerSubtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    marginTop: 6,
    fontWeight: '500',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  uploadButtonIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  uploadButtonText: {
    color: colors.textLight,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  
  // Search Bar
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 10,
    color: colors.textTertiary,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
    padding: 0,
  },
  clearIcon: {
    fontSize: 24,
    color: colors.textTertiary,
    paddingHorizontal: 4,
  },
  
  // Toolbar
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sortOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: colors.gray100,
  },
  sortButtonActive: {
    backgroundColor: colors.primary + '15',
  },
  sortButtonText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  sortButtonTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  viewToggle: {
    flexDirection: 'row',
    gap: 4,
    backgroundColor: colors.gray100,
    borderRadius: 6,
    padding: 2,
  },
  viewButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
  },
  viewButtonActive: {
    backgroundColor: colors.background,
  },
  viewButtonIcon: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  
  // List View
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: 16,
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  listItemIconContainer: {
    marginRight: 14,
  },
  listItemInfo: {
    flex: 1,
    marginRight: 12,
  },
  listItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  listItemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaBadge: {
    backgroundColor: colors.gray100,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  listItemSize: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  listItemDot: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  listItemDate: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  deleteIconButton: {
    padding: 8,
  },
  deleteIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.error + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteIcon: {
    fontSize: 18,
  },
  
  // Grid View
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  gridItem: {
    flex: 1,
    backgroundColor: colors.background,
    marginBottom: 12,
    marginHorizontal: 4,
    borderRadius: 20,
    maxWidth: '48%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  gridItemContent: {
    padding: 18,
    alignItems: 'center',
  },
  gridItemIcon: {
    position: 'relative',
    marginBottom: 12,
  },
  gridDeleteButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: colors.error,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  gridDeleteIcon: {
    color: colors.textLight,
    fontSize: 18,
    fontWeight: 'bold',
    lineHeight: 20,
  },
  gridItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 6,
    width: '100%',
    lineHeight: 18,
  },
  gridItemSize: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
    backgroundColor: colors.gray100,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  
  // Empty States
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: colors.textLight,
    fontSize: 16,
    fontWeight: '600',
  },
  emptySearchContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptySearchText: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

export default FilesScreen;
