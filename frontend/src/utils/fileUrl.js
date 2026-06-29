export const SERVER_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api$/, '');

export const getFileUrl = (fileUrl) => `${SERVER_URL}${fileUrl}`;

export const getFileExt = (fileName = '') => fileName.split('.').pop()?.toLowerCase() || '';

export const isPdf = (fileName) => getFileExt(fileName) === 'pdf';
export const isDocx = (fileName) => getFileExt(fileName) === 'docx';
export const isDoc = (fileName) => getFileExt(fileName) === 'doc';
