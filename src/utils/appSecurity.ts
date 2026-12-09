export interface AppLockConfig {
  enabled: boolean;
  pin: string;
  biometricEnabled: boolean;
  timeoutSec: 0 | 60 | 300;
}

const APP_LOCK_KEY = 'tc3_app_lock_v1';
const USER_PASSWORD_KEY = 'tc3_user_password';

const DEFAULT_APP_LOCK: AppLockConfig = {
  enabled: false,
  pin: '',
  biometricEnabled: false,
  timeoutSec: 0
};

export function readAppLockConfig(): AppLockConfig {
  try {
    const raw = localStorage.getItem(APP_LOCK_KEY);
    if (!raw) return DEFAULT_APP_LOCK;
    const parsed = JSON.parse(raw) as Partial<AppLockConfig>;
    return {
      enabled: Boolean(parsed.enabled && parsed.pin && parsed.pin.length === 4),
      pin: typeof parsed.pin === 'string' ? parsed.pin : '',
      biometricEnabled: Boolean(parsed.biometricEnabled),
      timeoutSec:
        parsed.timeoutSec === 60 || parsed.timeoutSec === 300 ? parsed.timeoutSec : 0
    };
  } catch {
    return DEFAULT_APP_LOCK;
  }
}

export function saveAppLockConfig(cfg: AppLockConfig): void {
  try {
    localStorage.setItem(APP_LOCK_KEY, JSON.stringify(cfg));
    window.dispatchEvent(new CustomEvent('tc3_app_lock_changed', { detail: cfg }));
  } catch {
    // ignore storage errors
  }
}

export function getSavedAccountPassword(): string {
  try {
    return localStorage.getItem(USER_PASSWORD_KEY) || '';
  } catch {
    return '';
  }
}

export function saveAccountPassword(nextPassword: string): void {
  try {
    localStorage.setItem(USER_PASSWORD_KEY, nextPassword);
  } catch {
    // ignore
  }
}

export function verifyAccountPassword(entered: string): boolean {
  const trimmed = entered.trim();
  if (!trimmed) return false;
  const saved = getSavedAccountPassword();
  if (saved) {
    return trimmed === saved;
  }
  // Fallback for accounts created before password persistence or via Google/quick login
  return trimmed.length >= 4;
}

export async function verifyBiometricPrompt(opts?: {
  email?: string;
  displayName?: string;
  title?: string;
  subtitle?: string;
}): Promise<boolean> {
  // 1. Native Android BiometricPrompt via TimeCapitalBridge (Fingerprint / Face ID)
  if (typeof window !== 'undefined') {
    const bridge = (
      window as unknown as {
        TimeCapitalBridge?: {
          authenticateBiometric?: (title: string, subtitle: string, negativeText: string) => void;
        };
      }
    ).TimeCapitalBridge;

    if (bridge?.authenticateBiometric) {
      return new Promise<boolean>((resolve) => {
        let settled = false;
        const finish = (ok: boolean) => {
          if (settled) return;
          settled = true;
          window.removeEventListener('tc-biometric-result', onResult as EventListener);
          window.clearTimeout(timer);
          resolve(ok);
        };
        const onResult = (e: CustomEvent<string>) => {
          finish(e?.detail === 'success');
        };
        const timer = window.setTimeout(() => finish(false), 60_000);
        window.addEventListener('tc-biometric-result', onResult as EventListener);
        try {
          bridge.authenticateBiometric!(
            opts?.title || 'TIME CAPITAL',
            opts?.subtitle || 'Підтвердіть особу за допомогою біометрії',
            'PIN'
          );
        } catch {
          finish(false);
        }
      });
    }
  }

  // 2. Fallback: WebAuthn in desktop/mobile browsers
  try {
    const canUseWebAuthn =
      typeof window !== 'undefined' &&
      typeof window.PublicKeyCredential !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      !!navigator.credentials?.create;

    if (canUseWebAuthn) {
      const available =
        await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(
          () => false
        );
      if (available) {
        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge);
        const userId = new Uint8Array(16);
        window.crypto.getRandomValues(userId);
        await navigator.credentials.create({
          publicKey: {
            challenge,
            rp: { name: 'Time Capital' },
            user: {
              id: userId,
              name: opts?.email || 'user@timecapital.app',
              displayName: opts?.displayName || 'Time Capital User'
            },
            pubKeyCredParams: [
              { type: 'public-key', alg: -7 },
              { type: 'public-key', alg: -257 }
            ],
            authenticatorSelection: {
              authenticatorAttachment: 'platform',
              userVerification: 'required'
            },
            timeout: 45000
          }
        });
        return true;
      }
    }
    // Never auto-approve when real platform WebAuthn is unavailable in WebView
    return false;
  } catch {
    return false;
  }
}
