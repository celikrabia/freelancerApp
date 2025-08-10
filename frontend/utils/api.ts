const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8001';

export const getApiUrl = (endpoint: string): string => {
  // endpoint zaten / ile başlıyorsa direkt ekle
  if (endpoint.startsWith('/')) {
    return `${API_BASE_URL}${endpoint}`;
  }
  // endpoint / ile başlamıyorsa /api/v1/ ekle
  return `${API_BASE_URL}/api/v1/${endpoint}`;
};

export const getAuthHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
}; 