import { useCallback, useEffect, useState } from 'react';
import {
  fetchSession,
  getStoredSessionUser,
  loginUser,
  logoutUser,
  registerUser,
  sendVerificationEmail,
  storeSessionUser,
} from '../catalog/api';
import { useAsyncResource } from '../catalog/useAsyncResource';

export function useSession() {
  const [localUser, setLocalUser] = useState(() => getStoredSessionUser());
  const [verificationPreviewUrl, setVerificationPreviewUrl] = useState(null);
  const [refreshToken, setRefreshToken] = useState(0);
  const loadSession = useCallback(() => fetchSession(), [refreshToken]);
  const state = useAsyncResource(loadSession, null, true);

  useEffect(() => {
    if (state.isLoading) {
      return;
    }

    setLocalUser(state.data || null);
    storeSessionUser(state.data || null);
  }, [state.data, state.isLoading]);

  async function login(input) {
    const user = await loginUser(input);
    setLocalUser(user);
    storeSessionUser(user);
    return user;
  }

  async function register(input) {
    const payload = await registerUser(input);
    setLocalUser(payload.user);
    storeSessionUser(payload.user);
    setVerificationPreviewUrl(payload.verificationPreviewUrl || null);
    return payload.user;
  }

  async function logout() {
    try {
      await logoutUser();
    } finally {
      setLocalUser(null);
      storeSessionUser(null);
      setVerificationPreviewUrl(null);
    }
  }

  async function resendVerification() {
    const payload = await sendVerificationEmail();
    setVerificationPreviewUrl(payload.verificationPreviewUrl || null);
    return payload;
  }

  return {
    user: localUser,
    error: state.error,
    isLoading: state.isLoading,
    login,
    logout,
    refresh: () => {
      setLocalUser(getStoredSessionUser());
      setVerificationPreviewUrl(null);
      setRefreshToken((value) => value + 1);
    },
    register,
    resendVerification,
    verificationPreviewUrl,
  };
}
