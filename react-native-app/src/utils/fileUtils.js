import { colors } from '../theme/colors';

// Formatear tamaño de archivo
export const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Formatear fecha
export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const now = new Date();
  const diffTime = Math.abs(now - d);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return 'Hoy ' + d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  } else if (diffDays === 1) {
    return 'Ayer ' + d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  } else if (diffDays < 7) {
    return diffDays + ' días atrás';
  } else {
    return d.toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' });
  }
};

// Obtener extensión de archivo
export const getFileExtension = (filename) => {
  if (!filename) return '';
  const parts = filename.split('.');
  return parts.length > 1 ? parts.pop().toLowerCase() : '';
};

// Obtener tipo de archivo
export const getFileType = (filename) => {
  const ext = getFileExtension(filename);
  
  const types = {
    // Documentos
    doc: 'document',
    docx: 'document',
    txt: 'document',
    rtf: 'document',
    odt: 'document',
    
    // Hojas de cálculo
    xls: 'spreadsheet',
    xlsx: 'spreadsheet',
    csv: 'spreadsheet',
    ods: 'spreadsheet',
    
    // Presentaciones
    ppt: 'presentation',
    pptx: 'presentation',
    odp: 'presentation',
    
    // PDF
    pdf: 'pdf',
    
    // Imágenes
    jpg: 'image',
    jpeg: 'image',
    png: 'image',
    gif: 'image',
    bmp: 'image',
    svg: 'image',
    webp: 'image',
    
    // Videos
    mp4: 'video',
    avi: 'video',
    mov: 'video',
    wmv: 'video',
    flv: 'video',
    mkv: 'video',
    webm: 'video',
    
    // Audio
    mp3: 'audio',
    wav: 'audio',
    ogg: 'audio',
    m4a: 'audio',
    flac: 'audio',
    
    // Archivos comprimidos
    zip: 'archive',
    rar: 'archive',
    '7z': 'archive',
    tar: 'archive',
    gz: 'archive',
    
    // Código
    js: 'code',
    jsx: 'code',
    ts: 'code',
    tsx: 'code',
    py: 'code',
    java: 'code',
    cpp: 'code',
    c: 'code',
    html: 'code',
    css: 'code',
    json: 'code',
    xml: 'code',
  };
  
  return types[ext] || 'default';
};

// Obtener color por tipo de archivo
export const getFileColor = (filename) => {
  const type = getFileType(filename);
  return colors.fileTypes[type] || colors.fileTypes.default;
};

// Obtener icono por tipo de archivo (emoji)
export const getFileIcon = (filename) => {
  const type = getFileType(filename);
  
  const icons = {
    document: '📄',
    spreadsheet: '📊',
    presentation: '📽️',
    pdf: '📕',
    image: '🖼️',
    video: '🎬',
    audio: '🎵',
    archive: '📦',
    code: '💻',
    default: '📎'
  };
  
  return icons[type] || icons.default;
};

// Filtrar archivos por búsqueda
export const filterFiles = (files, searchQuery) => {
  if (!searchQuery) return files;
  const query = searchQuery.toLowerCase();
  return files.filter(file => 
    file.name.toLowerCase().includes(query)
  );
};

// Ordenar archivos
export const sortFiles = (files, sortBy = 'name', sortOrder = 'asc') => {
  const sorted = [...files].sort((a, b) => {
    let compareA, compareB;
    
    switch (sortBy) {
      case 'name':
        compareA = a.name.toLowerCase();
        compareB = b.name.toLowerCase();
        break;
      case 'size':
        compareA = a.size;
        compareB = b.size;
        break;
      case 'date':
        compareA = new Date(a.uploadDate).getTime();
        compareB = new Date(b.uploadDate).getTime();
        break;
      case 'type':
        compareA = getFileExtension(a.name);
        compareB = getFileExtension(b.name);
        break;
      default:
        return 0;
    }
    
    if (compareA < compareB) return sortOrder === 'asc' ? -1 : 1;
    if (compareA > compareB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });
  
  return sorted;
};
