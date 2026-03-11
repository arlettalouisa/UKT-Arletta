import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./login.css";

function Login() { // Hapus onLogin kalau kamu sudah pakai localStorage & navigate
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            // PASTIKAN URL ini sama dengan yang ada di server.js (misal /api/login atau /auth/login)
            const response = await axios.post(
                "http://localhost:5000/auth/login",
                { username, password }
            );
       
            if (response.data.token) {
                localStorage.setItem("token", response.data.token);
                // Simpan nama admin juga kalau perlu buat di dashboard
                localStorage.setItem("username", username);
                
                alert("Login berhasil! Selamat datang, " + username);
                navigate("/dashboard"); // Langsung lempar ke dashboard
            }
        } catch (error) {
            console.error("Detail Error:", error.response?.data || error.message);
            // Kasih pesan yang lebih jelas dari backend
            const pesanError = error.response?.data?.message || "Server tidak merespon (cek backend)";
            alert("Login gagal: " + pesanError);
        }
    };

    return (
        <div className="login-wrapper"> {/* Gunakan wrapper agar bisa dipusatkan di CSS */}
            <div className="login-container">
                <h2>Login Toko Elektronik</h2>
                <form onSubmit={handleLogin}>
                    <div className="input-group">
                        <input
                            type="text"
                            placeholder="Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                    <div className="input-group">
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="login-btn">Login Sekarang</button>
                </form>
            </div>
        </div>
    );
}

export default Login;