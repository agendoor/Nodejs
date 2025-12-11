const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) {
    console.log('[Push] Service Worker não suportado');
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/'
    });
    console.log('[Push] Service Worker registrado:', registration);
    return registration;
  } catch (error) {
    console.error('[Push] Erro ao registrar Service Worker:', error);
    return null;
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    console.log('[Push] Notificações não suportadas');
    return 'denied';
  }

  if (Notification.permission === 'granted') {
    return 'granted';
  }

  if (Notification.permission === 'denied') {
    return 'denied';
  }

  const permission = await Notification.requestPermission();
  return permission;
}

export async function subscribeToPush(registration: ServiceWorkerRegistration): Promise<PushSubscription | null> {
  try {
    let subscription = await registration.pushManager.getSubscription();
    
    if (subscription) {
      console.log('[Push] Já inscrito:', subscription);
      return subscription;
    }

    if (!VAPID_PUBLIC_KEY) {
      console.log('[Push] VAPID key não configurada - usando notificações locais');
      return null;
    }

    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    });

    console.log('[Push] Nova inscrição:', subscription);
    return subscription;
  } catch (error) {
    console.error('[Push] Erro ao inscrever:', error);
    return null;
  }
}

export async function unsubscribeFromPush(): Promise<boolean> {
  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    
    if (subscription) {
      await subscription.unsubscribe();
      console.log('[Push] Desinscrito com sucesso');
      return true;
    }
    return false;
  } catch (error) {
    console.error('[Push] Erro ao desinscrever:', error);
    return false;
  }
}

export async function sendSubscriptionToServer(subscription: PushSubscription, userId: string): Promise<boolean> {
  try {
    const response = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        subscription: subscription.toJSON(),
        userId
      }),
    });

    if (!response.ok) {
      throw new Error('Erro ao salvar inscrição');
    }

    console.log('[Push] Inscrição salva no servidor');
    return true;
  } catch (error) {
    console.error('[Push] Erro ao salvar inscrição:', error);
    return false;
  }
}

export function showLocalNotification(title: string, options?: NotificationOptions): void {
  if (!('Notification' in window)) {
    console.log('[Push] Notificações não suportadas');
    return;
  }

  if (Notification.permission !== 'granted') {
    console.log('[Push] Permissão não concedida');
    return;
  }

  const defaultOptions: NotificationOptions = {
    icon: '/images/logo-marcaai.svg',
    badge: '/images/logo-marcaai.svg',
    tag: 'marcaai-local',
    ...options
  };

  new Notification(title, defaultOptions);
}

export async function initializePushNotifications(userId?: string): Promise<{
  permission: NotificationPermission;
  subscription: PushSubscription | null;
  registration: ServiceWorkerRegistration | null;
}> {
  const registration = await registerServiceWorker();
  const permission = await requestNotificationPermission();
  
  let subscription: PushSubscription | null = null;
  
  if (permission === 'granted' && registration) {
    subscription = await subscribeToPush(registration);
    
    if (subscription && userId) {
      await sendSubscriptionToServer(subscription, userId);
    }
  }

  return { permission, subscription, registration };
}

export function checkNotificationSupport(): {
  notifications: boolean;
  serviceWorker: boolean;
  push: boolean;
} {
  return {
    notifications: 'Notification' in window,
    serviceWorker: 'serviceWorker' in navigator,
    push: 'PushManager' in window
  };
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}
