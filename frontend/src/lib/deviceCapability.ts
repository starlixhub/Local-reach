export interface DeviceCapability {
  supportsWebGL: boolean;
  isLowEnd: boolean;
  isTouchDevice: boolean;
  shouldUse3D: boolean;
}

export function detectDeviceCapability(): DeviceCapability {
  if (typeof window === 'undefined') {
    return { supportsWebGL: false, isLowEnd: true, isTouchDevice: false, shouldUse3D: false };
  }

  // Allow explicit ?mode=2d or ?mode=3d override for testing
  const params = new URLSearchParams(window.location.search);
  const modeOverride = params.get('mode');

  const isTouchDevice =
    window.matchMedia('(pointer: coarse)').matches ||
    (navigator.maxTouchPoints > 0 && window.innerWidth < 1024);

  // Check WebGL support
  let supportsWebGL = false;
  try {
    const canvas = document.createElement('canvas');
    supportsWebGL = !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    supportsWebGL = false;
  }

  const nav = navigator as Navigator & { deviceMemory?: number };
  const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2;
  const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;
  const isSmallLowEndMobile = window.innerWidth < 480 && (lowMemory || lowCores);

  const isLowEnd = lowMemory || lowCores || isSmallLowEndMobile;

  let shouldUse3D = supportsWebGL && !isLowEnd;
  if (modeOverride === '2d') shouldUse3D = false;
  if (modeOverride === '3d' && supportsWebGL) shouldUse3D = true;

  return {
    supportsWebGL,
    isLowEnd,
    isTouchDevice,
    shouldUse3D
  };
}
