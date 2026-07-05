import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import "./index.css";

const LOGIN_URL =
  "https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/auth/signin";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [showError, setShowError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const jwtToken = Cookies.get("jwt_token");
  if (jwtToken !== undefined) {
    return <Navigate to="/" replace />;
  }

  const submitForm = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(LOGIN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const responseJson = await response.json();

      if (response.ok) {
        Cookies.set("jwt_token", responseJson.data.token, { expires: 30 });
        navigate("/", { replace: true });
      } else {
        setErrorMsg(responseJson.message || "Invalid email or password");
        setShowError(true);
      }
    } catch (error) {
      setErrorMsg("Something went wrong. Please try again.");
      setShowError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-form">
        <h1 className="headGo">Go Business</h1>
        <p>Sign in to open your referral dashboard.</p>
        <div className="business">
          <form onSubmit={submitForm}>
            <label htmlFor="username">Email</label>
            <br />
            <input
              type="text"
              id="username"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <br />
            <label htmlFor="password">Password</label>
            <br />
            <input
              type="password"
              id="password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <br />
            <br />
            <div>
              <button
                type="submit"
                className="login-button"
                disabled={isSubmitting}
              >
                Sign in
              </button>
            </div>
            {showError && <p className="error-text">{errorMsg}</p>}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
