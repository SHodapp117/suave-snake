import { useAppStore } from '@/store';

export function CRTOverlay() {
  const crtEffectEnabled = useAppStore((state) => state.crtEffectEnabled);

  if (!crtEffectEnabled) return null;

  return <div className="crt-overlay" aria-hidden="true" />;
}
