import { useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/auth/login", { identifier, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.user.role);

      if (res.data.user.role === "student") navigate("/dashboard");
      else navigate("/admin");
    } catch (err) {
      alert("Login gagal!");
    }
  };

  return (
    // Tambahkan p-4 agar di layar kecil form tidak menempel ke ujung layar
    <div className="min-h-screen flex items-center justify-center bg-gray-100 text-black p-4">
      <form
        onSubmit={handleLogin}
        // PERUBAHAN DI SINI:
        // 1. w-1/3 diganti menjadi w-full max-w-md
        //    (agar lebar penuh di HP, tapi maksimal segini di desktop)
        // 2. p-6 md:p-8
        //    (padding lebih kecil di HP, lebih besar di desktop)
        className="bg-white shadow-lg rounded-xl p-6 md:p-8 w-full max-w-md"
      >
        <h1 className="text-2xl font-bold text-center mb-6">
          Selamat datang kembali !
        </h1>
        <p className="text-base md:text-lg text-center mb-6 text-gray-600">
          Masuk untuk melanjutkan perjalanan belajarmu dan tingkatkan skor TOEIC-mu.
        </p>

        <label className="block text-lg font-bold mb-1">NISN</label>
        <input
          type="text"
          placeholder="NISN atau Email"
          className="w-full border border-gray-300 p-2 mb-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />

        <label className="block text-lg font-bold mb-1">Password</label>
        <input
          type="password"
          placeholder="Password"
          className="w-full border border-gray-300 p-2 mb-6 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        
        <button className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition duration-200">
          Masuk
        </button>
      </form>
    </div>
  );
}