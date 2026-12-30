/** iOS Safari는 홈 화면에 추가한 뒤에만 지원한다 */
export const isNotificationSupported = () => 'Notification' in window

/** 알림 권한을 요청한다. 버튼을 누른 순간에 호출해야 브라우저가 막지 않는다 */
export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!isNotificationSupported()) return false
  if (Notification.permission !== 'default') return Notification.permission === 'granted'
  return (await Notification.requestPermission()) === 'granted'
}
