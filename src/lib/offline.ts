export type OfflineReply = { ok: boolean; message?: string; saved?: boolean };
export async function offlineRequest(
  type: 'DOWNLOAD' | 'STATUS' | 'REMOVE',
): Promise<OfflineReply> {
  if (!('serviceWorker' in navigator)) throw new Error('Браузер не підтримує офлайн-збереження.');
  if (process.env.NODE_ENV !== 'production')
    throw new Error('Офлайн-режим доступний у production: npm run build && npm start.');
  await navigator.serviceWorker.register('/sw.js');
  const registration = await navigator.serviceWorker.ready;
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    const timeout = setTimeout(() => {
      channel.port1.close();
      reject(new Error('Не вдалося завершити операцію. Перевірте з’єднання та спробуйте ще раз.'));
    }, 90000);
    channel.port1.onmessage = (event) => {
      clearTimeout(timeout);
      channel.port1.close();
      const result = event.data as OfflineReply;
      if (!result.ok) reject(new Error(result.message ?? 'Помилка кешування.'));
      else resolve(result);
    };
    registration.active?.postMessage({ type }, [channel.port2]);
  });
}
