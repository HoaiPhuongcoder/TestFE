import { useState } from "react";
import {
  signInWithPopup,
  signOut,
  GithubAuthProvider,
  type AuthError,
} from "firebase/auth";
import { auth, githubProvider } from "../firebase";

export const GITHUB_ACCESS_TOKEN_KEY = "gh_access_token";

export function useGithubLogin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, githubProvider);
      const credential = GithubAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        localStorage.setItem(GITHUB_ACCESS_TOKEN_KEY, credential.accessToken);
      }
    } catch (err) {
      const authError = err as AuthError;
      switch (authError.code) {
        case "auth/popup-closed-by-user":
          setError("Popup đã bị đóng. Vui lòng thử lại.");
          break;
        case "auth/popup-blocked":
          setError(
            "Popup bị chặn bởi trình duyệt. Vui lòng cho phép popup và thử lại.",
          );
          break;
        case "auth/account-exists-with-different-credential":
          setError("Tài khoản đã tồn tại với phương thức đăng nhập khác.");
          break;
        default:
          setError(`Lỗi: ${authError.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      localStorage.removeItem(GITHUB_ACCESS_TOKEN_KEY);
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setLoading(false);
    }
  };

  return { login, logout, loading, error };
}
