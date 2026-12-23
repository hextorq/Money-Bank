import { Link } from "react-router-dom";

function SignIn() {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Sign In</h1>
        <p>Welcome back to Money Monkey</p>

        <form onSubmit={(e) => e.preventDefault()}>
          <label>
            Email
            <input type="email" placeholder="Enter your email" required />
          </label>

          <label>
            Password
            <input type="password" placeholder="Enter your password" required />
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