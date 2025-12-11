import { auth } from './firebase';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

// Debug: Log da URL da API
if (typeof window !== 'undefined') {
  console.log('📡 API URL configurada:', API_URL);
  console.log('📡 NEXT_PUBLIC_API_URL:', process.env.NEXT_PUBLIC_API_URL);
}

async function getAuthToken() {
  try {
    const firebaseAuth = auth();
    const user = firebaseAuth.currentUser;
    if (user) {
      return await user.getIdToken();
    }
  } catch (error) {
    console.error('Erro ao obter token de autenticação:', error);
  }
  return null;
}

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = await getAuthToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    let data;
    try {
      data = await response.json();
    } catch (parseError) {
      console.error('Erro ao parsear JSON:', parseError, 'Response status:', response.status);
      throw new Error(`Erro ao parsear resposta (HTTP ${response.status})`);
    }

    if (!response.ok) {
      throw new Error(data.message || `Erro na requisição (HTTP ${response.status})`);
    }

    return data;
  } catch (error: any) {
    console.error('Erro na requisição para:', `${API_URL}${endpoint}`, error);
    throw error;
  }
}

export const api = {
  auth: {
    register: (userData: any) => apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),
    updateProfile: (profileData: any) => apiRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    }),
    getProfile: () => apiRequest('/auth/profile'),
    deleteAccount: () => apiRequest('/auth/account', {
      method: 'DELETE',
    }),
  },
  dependents: {
    list: () => apiRequest('/auth/dependentes'),
    add: (data: { nome: string; telefone: string }) => apiRequest('/auth/dependentes', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    remove: (id: string) => apiRequest(`/auth/dependentes/${id}`, {
      method: 'DELETE',
    }),
  },
  transactions: {
    create: (data: any) => apiRequest('/transactions/auto', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    confirm: (id: string) => apiRequest(`/transactions/${id}/confirm`, {
      method: 'PUT',
    }),
    list: (filters?: any) => {
      const params = new URLSearchParams(filters).toString();
      return apiRequest(`/transactions?${params}`);
    },
    delete: (id: string) => apiRequest(`/transactions/${id}`, {
      method: 'DELETE',
    }),
  },
  receipts: {
    upload: async (file: File, metadata: any) => {
      const token = await getAuthToken();
      const formData = new FormData();
      formData.append('file', file);
      formData.append('descricao', metadata.descricao || '');
      if (metadata.transacaoId) {
        formData.append('transacaoId', metadata.transacaoId);
      }

      const response = await fetch(`${API_URL}/receipts/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      return await response.json();
    },
    list: () => apiRequest('/receipts'),
    get: (id: string) => apiRequest(`/receipts/${id}`),
  },
  whatsapp: {
    sendReceipt: (data: any) => apiRequest('/whatsapp/send-receipt', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  },
  categories: {
    list: () => apiRequest('/categories'),
    create: (data: any) => apiRequest('/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    delete: (id: string) => apiRequest(`/categories/${id}`, {
      method: 'DELETE',
    }),
  },
  accounts: {
    list: () => apiRequest('/accounts'),
    create: (data: any) => apiRequest('/accounts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    transfer: (data: any) => apiRequest('/accounts/transfer', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  },
  insights: {
    get: () => apiRequest('/insights'),
    getMetasProgress: () => apiRequest('/insights/metas-progress'),
    getProjecaoMensal: () => apiRequest('/insights/projecao-mensal'),
  },
  recurringTransactions: {
    list: () => apiRequest('/recurring-transactions'),
    create: (data: any) => apiRequest('/recurring-transactions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    get: (id: string) => apiRequest(`/recurring-transactions/${id}`),
    update: (id: string, data: any) => apiRequest(`/recurring-transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: string) => apiRequest(`/recurring-transactions/${id}`, {
      method: 'DELETE',
    }),
    toggle: (id: string) => apiRequest(`/recurring-transactions/${id}/toggle`, {
      method: 'PATCH',
    }),
  },
  push: {
    subscribe: (subscription: any, userId: string) => apiRequest('/push/subscribe', {
      method: 'POST',
      body: JSON.stringify({ subscription, userId }),
    }),
    unsubscribe: (endpoint: string) => apiRequest('/push/unsubscribe', {
      method: 'POST',
      body: JSON.stringify({ endpoint }),
    }),
    getReminders: () => apiRequest('/push/reminders'),
    sendTest: () => apiRequest('/push/test', {
      method: 'POST',
    }),
  },
};
