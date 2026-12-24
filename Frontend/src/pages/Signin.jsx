import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/auth";

function SignIn() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(Object.fromEntries(new FormData(e.currentTarget)));
      navigate("/home", { replace: true });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Sign In</h1>
        <p>Welcome back to Money Monkey</p>

        <form onSubmit={handleSubmit}>
          <label>
            Email
            <input name="email" type="email" placeholder="Enter your email" required />
          </label>

          <label>
            Password
            <input name="password" type="password" maxLength={72} placeholder="Enter your password" required />
          </label>

          {error && <p role="alert" className="error-message">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p>
          New here? <Link to="/signup">Create an account</Link>
        </p>
      </section>
    </main>
  );
}

export default SignIn;