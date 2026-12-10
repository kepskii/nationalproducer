import React, { useEffect, useState } from 'react';
import { useLanguage } from '../i18n';

const BUILD = typeof __BUILD_ID__ === 'string' ? __BUILD_ID__ : 'dev';

async function hasNewVersion(): Promise<boolean> {
  try {
    const r = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) return false;
    const j = (await r.json()) as { build?: string };
    return !!j.build && BUILD !== 'dev' && j.build !== BUILD;
  } catch {
    return false;
  }
}

/** Banner "Update tersedia": cek versi saat dibuka, saat kembali ke app, dan tiap 5 menit. */
export const UpdatePrompt: React.FC = () => {
  const { tr } = useLanguage();
  const [available, setAvailable] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    const check = () => {
      void hasNewVersion().then((v) => alive && v && setAvailable(true));
    };
    check();
    const onVis = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', onVis);
    const id = window.setInterval(check, 5 * 60 * 1000);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onVis);
      window.clearInterval(id);
    };
  }, []);

  const update = async () => {
    setBusy(true);
    try {
      // Hapus cache aplikasi (bukan save game di localStorage) lalu muat ulang versi baru
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => !k.startsWith('npxi-media')).map((k) => caches.delete(k)));
      const regs = await navigator.serviceWorker?.getRegistrations?.();
      await Promise.all((regs ?? []).map((r) => r.unregister()));
    } catch {
      /* lanjut reload */
    }
    window.location.reload();
  };

  if (!available) return null;
  return (
    <div
      role="alert"
      style={{
        position: 'fixed', left: 12, right: 12, bottom: 16, zIndex: 9999, maxWidth: 460, margin: '0 auto',
        background: 'linear-gradient(135deg,#4a1b69,#8b2fc9)', color: '#fff', borderRadius: 16, padding: '12px 14px',
        boxShadow: '0 8px 30px #000a', display: 'flex', alignItems: 'center', gap: 10, border: '1px solid #ffd54a88',
      }}
    >
      <div style={{ flex: 1, fontSize: 13 }}>
        <b>{tr('Update baru tersedia!', 'New update available!', '새로운 업데이트가 있습니다!')}</b>
        <div style={{ opacity: 0.85, fontSize: 12 }}>
          {tr('Fitur baru siap. Progres game-mu tetap aman.', 'New features ready. Your game progress stays safe.', '새로운 기능이 준비되었습니다. 저장 데이터는 안전하게 유지됩니다.')}
        </div>
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={update}
        style={{ border: 0, borderRadius: 999, padding: '9px 16px', fontWeight: 900, background: '#ffd54a', color: '#2a0f47' }}
      >
        {busy ? tr('Memuat…', 'Loading…', '불러오는 중…') : tr('Update', 'Update', '업데이트')}
      </button>
    </div>
  );
};
