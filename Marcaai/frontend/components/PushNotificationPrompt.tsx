'use client';

import { useState, useEffect } from 'react';
import { Bell, BellOff, X, Check } from 'lucide-react';
import { 
  checkNotificationSupport, 
  getNotificationPermission,
  initializePushNotifications,
  showLocalNotification
} from '@/lib/pushNotifications';
import { useAuth } from '@/contexts/AuthContext';

interface PushNotificationPromptProps {
  onClose?: () => void;
  showAsCard?: boolean;
}

export default function PushNotificationPrompt({ onClose, showAsCard = false }: PushNotificationPromptProps) {
  const { user } = useAuth();
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported' | 'loading'>('loading');
  const [isSupported, setIsSupported] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showPrompt, setShowPrompt] = useState(true);

  useEffect(() => {
    const support = checkNotificationSupport();
    setIsSupported(support.notifications);
    
    if (support.notifications) {
      setPermission(getNotificationPermission());
    } else {
      setPermission('unsupported');
    }
  }, []);

  const handleEnableNotifications = async () => {
    setIsLoading(true);
    
    try {
      const result = await initializePushNotifications(user?.uid);
      setPermission(result.permission);
      
      if (result.permission === 'granted') {
        showLocalNotification('Notificações ativadas!', {
          body: 'Você receberá lembretes de contas a vencer.',
          tag: 'welcome-notification'
        });
        
        setTimeout(() => {
          setShowPrompt(false);
          onClose?.();
        }, 2000);
      }
    } catch (error) {
      console.error('Erro ao ativar notificações:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    onClose?.();
    localStorage.setItem('push-notification-dismissed', 'true');
  };

  if (!showPrompt) return null;
  if (permission === 'loading') return null;
  if (permission === 'granted' && !showAsCard) return null;

  if (showAsCard) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-3 mb-4">
          {permission === 'granted' ? (
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <Check className="text-green-600 dark:text-green-400" size={24} />
            </div>
          ) : (
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
              <Bell className="text-blue-600 dark:text-blue-400" size={24} />
            </div>
          )}
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Notificações Push
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Receba lembretes no navegador
            </p>
          </div>
        </div>

        {!isSupported ? (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <BellOff className="text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" size={20} />
              <div>
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  Seu navegador não suporta notificações push.
                </p>
                <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                  Tente usar Chrome, Firefox ou Edge.
                </p>
              </div>
            </div>
          </div>
        ) : permission === 'granted' ? (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Check className="text-green-600 dark:text-green-400" size={20} />
              <p className="text-sm text-green-800 dark:text-green-200">
                Notificações ativadas! Você receberá lembretes de contas.
              </p>
            </div>
          </div>
        ) : permission === 'denied' ? (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <BellOff className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" size={20} />
              <div>
                <p className="text-sm text-red-800 dark:text-red-200">
                  Notificações bloqueadas.
                </p>
                <p className="text-xs text-red-700 dark:text-red-300 mt-1">
                  Para ativar, clique no cadeado na barra de endereço e permita notificações.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={handleEnableNotifications}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Bell size={20} />
            {isLoading ? 'Ativando...' : 'Ativar Notificações'}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="fixed bottom-20 md:bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4">
        <button
          onClick={handleDismiss}
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          <X size={20} />
        </button>

        <div className="flex items-start gap-3 pr-6">
          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center flex-shrink-0">
            <Bell className="text-blue-600 dark:text-blue-400" size={20} />
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
              Ativar Lembretes
            </h4>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              Receba alertas de contas a vencer diretamente no navegador.
            </p>
          </div>
        </div>

        {!isSupported ? (
          <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-3">
            Navegador não suporta notificações
          </p>
        ) : permission === 'denied' ? (
          <p className="text-xs text-red-600 dark:text-red-400 mt-3">
            Notificações bloqueadas. Permita nas configurações do navegador.
          </p>
        ) : (
          <div className="flex gap-2 mt-4">
            <button
              onClick={handleDismiss}
              className="flex-1 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              Depois
            </button>
            <button
              onClick={handleEnableNotifications}
              disabled={isLoading}
              className="flex-1 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Ativando...' : 'Ativar'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
