const PUBLIC_VAPID_KEY = 'YOUR_PUBLIC_VAPID_KEY' // пока заглушка

// Запрашиваем разрешение на уведомления
export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    console.log('Browser does not support notifications')
    return false
  }

  const permission = await Notification.requestPermission()
  return permission === 'granted'
}

// Показываем локальное уведомление
export const showLocalNotification = (title, body, icon = '/vite.svg') => {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon,
      badge: '/vite.svg',
    })
  }
}

// Проверяем поддержку
export const isNotificationsSupported = () => {
  return 'Notification' in window && 'serviceWorker' in navigator
}