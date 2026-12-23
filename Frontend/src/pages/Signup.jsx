import { Link } from "react-router-dom";

function SignUp() {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Sign Up</h1>
        <p>Create your Money Monkey account</p>

        <form onSubmit={(e) => e.preventDefault()}>
          <label>
            Full Name
            <input type="text" placeholder="Enter your name" required />
          </label>

          <label>
            Email
            <input type="email" placeholder="Enter your email" required />
          </label>

          <label>
            Password
            <input type="password" placeholder="Enter your password" required />
          </label>

          <button type="submit">Sign Up</button>
        </form>

        <p>
          Already have an account? <Link to="/signin">Sign In</Link>
        </p>
      </section>
    </main>
  );
}

export default SignUp;