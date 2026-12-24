import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../api/auth";

function SignUp() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signup(Object.fromEntries(new FormData(e.currentTarget)));
      navigate("/home", { replace: true });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Sign Up</h1>
        <p>Create your Money Monkey account</p>

        <form onSubmit={handleSubmit}>
          <label>
            Full Name
            <input name="full_name" type="text" minLength={2} maxLength={150} placeholder="Enter your name" required />
          </label>

          <label>
            Email
            <input name="email" type="email" placeholder="Enter your email" required />
          </label>

          <label>
            Password
            <input name="password" type="password" minLength={8} maxLength={72} placeholder="Enter your password" required />
          </label>

          {error && <p role="alert" className="error-message">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <p>
          Already have an account? <Link to="/signin">Sign In</Link>
        </p>
      </section>
    </main>
  );
}

export default SignUp;