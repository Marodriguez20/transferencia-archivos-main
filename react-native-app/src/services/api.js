import { API_URL } from '../../constants/Api';

// Timeout para requests
const REQUEST_TIMEOUT = 60000; // 60 segundos

// Helper para crear requests con timeout
const fetchWithTimeout = (url, options = {}, timeout = REQUEST_TIMEOUT) => {
  return Promise.race([
    fetch(url, options),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Request timeout')), timeout)
    )
  ]);
};

// Helper para reintentar requests
const fetchWithRetry = async (url, options = {}, retries = 2) => {
  for (let i = 0; i <= retries; i++) {
    try {
      const response = await fetchWithTimeout(url, options);
      return response;
    } catch (error) {
      if (i === retries) throw error;
      // Esperar antes de reintentar (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
    }
  }
};

// Verificar si el servidor está disponible
export const checkServerHealth = async () => {
  try {
    const response = await fetchWithTimeout(`${API_URL}/health`, {}, 5000);
    return response.ok;
  } catch (error) {
    return false;
  }
};

// Obtener lista de archivos
export const fetchFiles = async () => {
  try {
    const response = await fetchWithRetry(`${API_URL}/files`);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Error ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    return { 
      success: false, 
      error: error.message || 'No se pudo conectar con el servidor' 
    };
  }
};

// Subir archivo con progreso simulado mejorado
export const uploadFile = async (file, onProgress) => {
  try {
    // Simular progreso mientras sube
    let progress = 0;
    const progressInterval = setInterval(() => {
      if (progress < 90) {
        progress += Math.random() * 15;
        if (progress > 90) progress = 90;
        if (onProgress) onProgress(Math.round(progress));
      }
    }, 500);

    const formData = new FormData();
    formData.append('file', {
      uri: file.uri,
      type: file.mimeType || 'application/octet-stream',
      name: file.name,
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 300000); // 5 minutos

    try {
      const response = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      clearInterval(progressInterval);

      if (onProgress) onProgress(100);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error ${response.status}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      clearTimeout(timeoutId);
      clearInterval(progressInterval);
      
      if (error.name === 'AbortError') {
        throw { 
          success: false, 
          error: 'Tiempo de espera agotado. El archivo es muy grande o la conexión es lenta.' 
        };
      }
      throw { 
        success: false, 
        error: error.message || 'Error al subir el archivo' 
      };
    }
  } catch (error) {
    return error;
  }
};

// Eliminar archivo
export const deleteFile = async (filename) => {
  try {
    const response = await fetchWithRetry(`${API_URL}/files/${encodeURIComponent(filename)}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Error al eliminar el archivo');
    }
    
    return { success: true };
  } catch (error) {
    return { 
      success: false, 
      error: error.message || 'No se pudo eliminar el archivo' 
    };
  }
};

// Verificar conexión a internet
export const checkConnection = async () => {
  try {
    // Intentar conectar con el servidor
    const response = await fetchWithTimeout(`${API_URL}/health`, {}, 3000);
    return response.ok;
  } catch (error) {
    return false;
  }
};

export default {
  checkServerHealth,
  fetchFiles,
  uploadFile,
  deleteFile,
  checkConnection,
};
