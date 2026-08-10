const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const fetchConfig = async () => {
  const response = await fetch(`${API_URL}/api/config`);
  return response.json();
};

export const checkoutOrder = async (items: any[], isMember: boolean) => {
  const response = await fetch(`${API_URL}/api/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items, isMember })
  });
  return response.json();
};

export const calculateOrder = async (items: any[], isMember: boolean) => {
  const response = await fetch(`${API_URL}/api/calculate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items, isMember })
  });
  return response.json();
};