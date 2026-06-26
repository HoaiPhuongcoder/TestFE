import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  useGithubLogin,
  GITHUB_ACCESS_TOKEN_KEY,
} from "../hooks/useGithubLogin";

export function HomePage() {
  const { user } = useAuth();
  const { logout, loading } = useGithubLogin();
  const navigate = useNavigate();

  const [idToken, setIdToken] = useState<string | null>(null);
  const [tokenCopied, setTokenCopied] = useState(false);
  const [tokenLoading, setTokenLoading] = useState(false);

  const [accessToken] = useState<string | null>(() =>
    localStorage.getItem(GITHUB_ACCESS_TOKEN_KEY),
  );
  const [accessTokenCopied, setAccessTokenCopied] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/login", { replace: true });
    }
  }, [user, navigate]);

  const fetchIdToken = async () => {
    if (!user) return;
    setTokenLoading(true);
    try {
      const token = await user.getIdToken(true);
      setIdToken(token);
    } catch (err) {
      console.error("Failed to get ID token:", err);
    } finally {
      setTokenLoading(false);
    }
  };

  const copyToken = async () => {
    if (!idToken) return;
    await navigator.clipboard.writeText(idToken);
    setTokenCopied(true);
    setTimeout(() => setTokenCopied(false), 2000);
  };

  const copyAccessToken = async () => {
    if (!accessToken) return;
    await navigator.clipboard.writeText(accessToken);
    setAccessTokenCopied(true);
    setTimeout(() => setAccessTokenCopied(false), 2000);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  if (!user) return null;

  const githubProfile = user.providerData.find(
    (p) => p.providerId === "github.com",
  );
  const googleProfile = user.providerData.find(
    (p) => p.providerId === "google.com",
  );
  const provider = githubProfile ? "github.com" : googleProfile ? "google.com" : user.providerData[0]?.providerId ?? "unknown";
  const githubUsername = githubProfile?.uid ?? "—";

  return (
    <div className="home-page">
      {/* Header */}
      <header className="home-header">
        <div className="header-brand">
          <div className="header-icon">
            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
            </svg>
          </div>
          <span>GitHub OAuth Test</span>
        </div>
        <button
          className="logout-btn"
          onClick={handleLogout}
          disabled={loading}
        >
          {loading ? "Đang đăng xuất..." : "Đăng xuất"}
        </button>
      </header>

      <main className="home-main">
        {/* Welcome banner */}
        <div className="welcome-banner">
          <div className="welcome-check">✓</div>
          <div>
            <h2>Đăng nhập thành công!</h2>
            <p>GitHub OAuth qua Firebase hoạt động đúng</p>
          </div>
        </div>

        <div className="cards-grid">
          {/* User info */}
          <div className="info-card">
            <h3 className="card-title">
              <span className="card-icon">👤</span> Thông tin người dùng
            </h3>
            <div className="user-profile">
              {user.photoURL && (
                <img src={user.photoURL} alt="Avatar" className="user-avatar" />
              )}
              <div className="user-details">
                <div className="info-row">
                  <span className="info-label">Tên</span>
                  <span className="info-value">{user.displayName ?? "—"}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Email</span>
                  <span className="info-value">{user.email ?? "—"}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Firebase UID</span>
                  <code className="info-code">{user.uid}</code>
                </div>
                <div className="info-row">
                  <span className="info-label">GitHub UID</span>
                  <code className="info-code">{githubUsername}</code>
                </div>
                <div className="info-row">
                  <span className="info-label">Provider</span>
                  <span className="info-badge">{provider}</span>
                </div>
              </div>
            </div>
          </div>

          {/* GitHub Access Token — only shown for GitHub provider */}
          {githubProfile && <div className="info-card">
            <h3 className="card-title">
              <span className="card-icon">🐙</span> GitHub Access Token
            </h3>
            <p className="card-desc">
              Dùng token này để gọi trực tiếp <strong>GitHub REST API</strong>{" "}
              thay mặt người dùng (scope: read:user, user:email).
            </p>
            {accessToken ? (
              <>
                <div className="token-box">
                  <div className="token-text">{accessToken}</div>
                  <button className="copy-btn" onClick={copyAccessToken}>
                    {accessTokenCopied ? "✅ Đã copy!" : "📋 Copy"}
                  </button>
                </div>
                <p className="token-note">
                  ⚠️ Token này bị xoá khỏi bộ nhớ khi bạn đăng xuất.
                </p>
              </>
            ) : (
              <div className="error-banner" style={{ marginBottom: 0 }}>
                <span>ℹ️</span>
                <span>
                  Không tìm thấy access token. Hãy đăng xuất và đăng nhập lại.
                </span>
              </div>
            )}
          </div>}

          {/* Firebase ID Token */}
          <div className="info-card full-width">
            <h3 className="card-title">
              <span className="card-icon">🔑</span> Firebase ID Token
            </h3>
            <p className="card-desc">
              Dùng token này để gửi lên backend và xác thực qua{" "}
              <strong>Firebase Admin SDK</strong>.
            </p>
            {!idToken && (
              <button
                className="fetch-token-btn"
                onClick={fetchIdToken}
                disabled={tokenLoading}
              >
                {tokenLoading ? (
                  <>
                    <div className="btn-spinner small" /> Đang lấy token...
                  </>
                ) : (
                  "🔄 Lấy ID Token"
                )}
              </button>
            )}
            {idToken && (
              <>
                <div className="token-box">
                  <div className="token-text">{idToken}</div>
                  <button className="copy-btn" onClick={copyToken}>
                    {tokenCopied ? "✅ Đã copy!" : "📋 Copy"}
                  </button>
                </div>
                <button
                  className="fetch-token-btn secondary"
                  onClick={fetchIdToken}
                  disabled={tokenLoading}
                  style={{ marginTop: "0.75rem" }}
                >
                  🔄 Làm mới token
                </button>
              </>
            )}
          </div>

          {/* Raw provider data */}
          <div className="info-card full-width">
            <h3 className="card-title">
              <span className="card-icon">📦</span> Raw Provider Data
            </h3>
            <pre className="raw-json">
              {JSON.stringify(user.providerData, null, 2)}
            </pre>
          </div>
        </div>
      </main>
    </div>
  );
}
