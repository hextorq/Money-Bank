import { useState } from "react";
import { Link } from "react-router-dom";

function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Sign In</h1>
        <p>Welcome back to Money Monkey.</p>

        <form onSubmit={(event) => event.preventDefault()}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          <button type="submit">Sign In</button>
        </form>

        <p>
          New here? <Link to="/signup">Create an account</Link>
        </p>
      </section>
    </main>
  );
}

export default SignIn;