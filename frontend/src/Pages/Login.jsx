
import { useState } from "react";
import "./Login.css";
import pizzaImage from "../Images/PizzaIncrit.png";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (!password.trim()) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!validate()) return;

    try {
      setLoading(true);

      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setServerError(data.error || "Login failed. Please try again.");
        return;
      }

      // Save the JWT token for authenticated requests
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);

      alert(`Login successful! You are logged in as ${data.role}.`);

      if (data.role === "ADMIN") {
        window.location.href = "/";
      } else if (data.role === "CLIENT") {
        window.location.href = "/";
      } else {
        setServerError("Unknown user role.");
      }

    } catch (error) {
      setServerError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-layout">

        {/* LEFT SIDE: PIZZA IMAGE */}
        <section
          className="login-visual"
          style={{
            backgroundImage: `linear-gradient(
              rgba(100, 0, 0, 0.35),
              rgba(100, 0, 0, 0.35)
            ), url("${pizzaImage}")`,
          }}
        >
        </section>

        {/* RIGHT SIDE: LOGIN FORM */}
        <section className="card login-card">

          <div className="login-heading">
            <h1>Pizza Pete's</h1>
            <h2>Welcome Back!</h2>
            <p>Login to enjoy your favorite pizzas.</p>
          </div>

          <form onSubmit={handleSubmit}>

            {/* EMAIL */}
            <div className="form-group">
              <label htmlFor="email">Email Address</label>

              <input
                id="email"
                type="email"
                className="input"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              {errors.email && (
                <span className="error-text">{errors.email}</span>
              )}
            </div>

            {/* PASSWORD */}
            <div className="form-group">
              <label htmlFor="password">Password</label>

              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {errors.password && (
                <span className="error-text">{errors.password}</span>
              )}
            </div>

            {/* SERVER ERROR */}
            {serverError && (
              <p className="error-text">{serverError}</p>
            )}

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              className="btn login-submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>

          </form>

          <div className="register-link">
            <p>
              Don't have an account? <a href="/register">Sign up</a>
            </p>
          </div>

        </section>
      </div>
    </div>
  );
}

export default Login;
