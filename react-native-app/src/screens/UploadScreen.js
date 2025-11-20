
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet, ActivityIndicator, StatusBar, ScrollView } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import FileIcon from '../components/FileIcon';
import { formatFileSize } from '../utils/fileUtils';
import { colors } from '../theme/colors';
import { uploadFile } from '../services/api';

const UploadScreen = ({ navigation }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const selectFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });
      
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedFile = result.assets[0];
        
        // Verificar tamaño (50MB máximo)
        const maxSize = 50 * 1024 * 1024;
        if (selectedFile.size > maxSize) {
          Alert.alert(
            'Archivo demasiado grande',
            'El tamaño máximo permitido es 50 MB'
          );
          return;
        }
        
        setFile(selectedFile);
      }
    } catch (err) {
      console.error('Error selecting file:', err);
      Alert.alert('Error', 'No se pudo seleccionar el archivo');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      Alert.alert('Error', 'No hay archivo seleccionado');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const result = await uploadFile(file, (progress) => {
        setUploadProgress(progress);
      });

      if (result.success) {
        setTimeout(() => {
          Alert.alert(
            '¡Éxito!',
            'Archivo subido correctamente',
            [
              {
                text: 'Ver archivos',
                onPress: () => navigation.navigate('Files'),
              },
              {
                text: 'Subir otro',
                onPress: () => {
                  setFile(null);
                  setUploadProgress(0);
                },
              },
            ]
          );
        }, 300);
      }
    } catch (error) {
      console.error('Upload error:', error);
      Alert.alert(
        'Error de subida',
        error.error || 'No se pudo subir el archivo. Verifica tu conexión e intenta nuevamente.',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Reintentar', onPress: handleUpload },
        ]
      );
    } finally {
      setUploading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setUploadProgress(0);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Subir Archivo</Text>
          <Text style={styles.headerSubtitle}>
            Selecciona un archivo para compartir en el servidor
          </Text>
        </View>

        {/* Drop Zone / File Picker */}
        {!file ? (
          <TouchableOpacity
            style={styles.dropZone}
            onPress={selectFile}
            activeOpacity={0.7}
            disabled={uploading}
          >
            <View style={styles.dropZoneContent}>
              <Text style={styles.dropZoneIcon}>📁</Text>
              <Text style={styles.dropZoneTitle}>Seleccionar archivo</Text>
              <Text style={styles.dropZoneText}>
                Toca aquí para elegir un archivo de tu dispositivo
              </Text>
              <View style={styles.dropZoneInfo}>
                <Text style={styles.dropZoneInfoText}>
                  Tamaño máximo: 50 MB
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ) : (
          <View style={styles.filePreview}>
            <View style={styles.filePreviewHeader}>
              <Text style={styles.filePreviewTitle}>Archivo seleccionado</Text>
              {!uploading && (
                <TouchableOpacity onPress={removeFile}>
                  <Text style={styles.removeButton}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
            
            <View style={styles.fileCard}>
              <FileIcon filename={file.name} size={64} />
              <View style={styles.fileCardInfo}>
                <Text style={styles.fileCardName} numberOfLines={2}>
                  {file.name}
                </Text>
                <Text style={styles.fileCardSize}>
                  {formatFileSize(file.size)}
                </Text>
                {file.mimeType && (
                  <Text style={styles.fileCardType}>
                    {file.mimeType}
                  </Text>
                )}
              </View>
            </View>

            {/* Progress Bar */}
            {uploading && (
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill, 
                      { width: `${uploadProgress}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.progressText}>
                  {uploadProgress}% {uploadProgress < 100 ? 'Subiendo...' : '¡Completado!'}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          {file && !uploading && (
            <TouchableOpacity
              style={styles.uploadButton}
              onPress={handleUpload}
            >
              <Text style={styles.uploadButtonIcon}>📤</Text>
              <Text style={styles.uploadButtonText}>Subir archivo</Text>
            </TouchableOpacity>
          )}
          
          {file && !uploading && (
            <TouchableOpacity
              style={styles.selectAnotherButton}
              onPress={selectFile}
            >
              <Text style={styles.selectAnotherButtonText}>
                Seleccionar otro archivo
              </Text>
            </TouchableOpacity>
          )}
          
          {uploading && (
            <View style={styles.uploadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.uploadingText}>
                Subiendo archivo al servidor...
              </Text>
            </View>
          )}
        </View>

        {/* Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>💡 Información</Text>
          <View style={styles.infoItem}>
            <Text style={styles.infoItemIcon}>✓</Text>
            <Text style={styles.infoItemText}>
              Los archivos se guardan en el servidor local
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoItemIcon}>✓</Text>
            <Text style={styles.infoItemText}>
              Tamaño máximo por archivo: 50 MB
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoItemIcon}>✓</Text>
            <Text style={styles.infoItemText}>
              Los archivos son accesibles desde todos los dispositivos en la red
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundSecondary,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  
  // Header
  header: {
    marginBottom: 28,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 10,
    letterSpacing: -1,
  },
  headerSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
    fontWeight: '500',
  },
  
  // Drop Zone
  dropZone: {
    backgroundColor: colors.primary + '08',
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: colors.primary + '40',
    borderRadius: 20,
    padding: 48,
    alignItems: 'center',
    marginBottom: 24,
  },
  dropZoneContent: {
    alignItems: 'center',
  },
  dropZoneIcon: {
    fontSize: 72,
    marginBottom: 20,
  },
  dropZoneTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 10,
    letterSpacing: -0.3,
  },
  dropZoneText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 24,
  },
  dropZoneInfo: {
    backgroundColor: colors.background,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  dropZoneInfoText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  
  // File Preview
  filePreview: {
    backgroundColor: colors.background,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  filePreviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  filePreviewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  removeButton: {
    fontSize: 24,
    color: colors.textTertiary,
    paddingHorizontal: 8,
  },
  fileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.gray50,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  fileCardInfo: {
    flex: 1,
    marginLeft: 18,
  },
  fileCardName: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  fileCardSize: {
    fontSize: 15,
    color: colors.textSecondary,
    fontWeight: '500',
    marginBottom: 4,
  },
  fileCardType: {
    fontSize: 13,
    color: colors.textTertiary,
  },
  
  // Progress
  progressContainer: {
    marginTop: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.gray200,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.success,
    borderRadius: 10,
    shadowColor: colors.success,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
  progressText: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    fontWeight: '600',
  },
  
  // Buttons
  buttonContainer: {
    gap: 14,
  },
  uploadButton: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    paddingVertical: 18,
    paddingHorizontal: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  uploadButtonIcon: {
    fontSize: 22,
    marginRight: 10,
  },
  uploadButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textLight,
    letterSpacing: 0.5,
  },
  selectAnotherButton: {
    backgroundColor: colors.background,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectAnotherButtonText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '500',
  },
  uploadingContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  uploadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  
  // Info Section
  infoSection: {
    marginTop: 32,
    backgroundColor: colors.background,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  infoItemIcon: {
    fontSize: 16,
    color: colors.success,
    marginRight: 12,
    marginTop: 2,
  },
  infoItemText: {
    flex: 1,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});

export default UploadScreen;
