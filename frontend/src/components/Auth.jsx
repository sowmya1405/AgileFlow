import { useState } from "react";
import api from "../services/api";
import "./Auth.css";

function Auth({ onLogin }) {
    const [isLogin, setIsLogin] = useState(true);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            if (isLogin) {
                const response = await api.post("/auth/login", {
                    email: formData.email,
                    password: formData.password
                });

                localStorage.setItem("token", response.data.token);

                onLogin();
            } else {
                await api.post("/auth/register", formData);

                setIsLogin(true);
                setFormData({
                    name: "",
                    email: formData.email,
                    password: ""
                });

                alert("Registration successful! Please log in.");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">

            <div className="auth-card">

                <h1>AgileFlow</h1>

                <p className="auth-subtitle">
                    {isLogin
                        ? "Welcome back! Sign in to continue."
                        : "Create your account to get started."}
                </p>

                <form onSubmit={handleSubmit}>

                    {!isLogin && (
                        <input
                            type="text"
                            name="name"
                            placeholder="Full Name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    )}

                    <input
                        type="email"
                        name="email"
                        placeholder="Email Address"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleChange}
                        minLength={8}
                        required
                    />

                    {error && (
                        <p className="auth-error">{error}</p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading
                            ? "Please wait..."
                            : isLogin
                                ? "Login"
                                : "Register"}
                    </button>

                </form>

                <p className="auth-switch">
                    {isLogin
                        ? "Don't have an account?"
                        : "Already have an account?"}

                    <span onClick={() => {
                        setIsLogin(!isLogin);
                        setError("");
                    }}>
                        {isLogin ? " Register" : " Login"}
                    </span>
                </p>

            </div>

        </div>
    );
}

export default Auth;