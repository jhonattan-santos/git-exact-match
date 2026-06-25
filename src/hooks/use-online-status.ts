import { useEffect, useState } from 'react'

function readOnlineStatus() {
  return typeof navigator === 'undefined' ? true : navigator.onLine
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(readOnlineStatus)

  useEffect(() => {
    function updateStatus() {
      setIsOnline(readOnlineStatus())
    }

    window.addEventListener('online', updateStatus)
    window.addEventListener('offline', updateStatus)

    return () => {
      window.removeEventListener('online', updateStatus)
      window.removeEventListener('offline', updateStatus)
    }
  }, [])

  return isOnline
}
