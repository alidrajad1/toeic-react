import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
    Home, 
    BookText, 
    AudioLines, 
    CheckSquare, 
    LogOut, 
    Menu, 
    X 
} from "lucide-react";
import api from "../api";

const Sidebar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [userInfo, setUserInfo] = useState({ name: "", nisn: "" });

    useEffect(() => {
        const fetchUserInfo = async () => {
            try {
                const res = await api.get("/dashboard");
                if (res.data.success && res.data.profile) {
                    setUserInfo({
                        name: res.data.profile.name || "",
                        nisn: res.data.profile.nisn || "",
                    });
                }
            } catch (err) {
                console.error("Error fetching user info:", err);
            }
        };
        fetchUserInfo();
    }, []);

    // --- PERBAIKAN: Fungsi Logout dikembalikan sepenuhnya ---
    const handleLogout = async () => {
        if (!window.confirm("Apakah Anda yakin ingin keluar?")) {
            return;
        }
    
        try {
            // Panggil API logout (opsional, tergantung backend)
            await api.post("/auth/logout");
            
            // Hapus data sesi di local storage
            localStorage.removeItem("token");
            localStorage.removeItem("role"); 
            localStorage.removeItem("user"); // Jaga-jaga jika ada item user
            
            // Arahkan kembali ke halaman login
            navigate("/"); 
        } catch (error) {
            console.error("Gagal Logout:", error);
            // Tetap paksa logout di frontend meskipun API error
            localStorage.removeItem("token");
            localStorage.removeItem("role");
            navigate("/");
        }
    };

    const navItems = [
        { icon: <Home size={20} />, label: "Beranda", to: "/dashboard" },
        { icon: <BookText size={20} />, label: "Materi Reading", to: "/reading" },
        { icon: <AudioLines size={20} />, label: "Materi Listening", to: "/listening" },
        { icon: <CheckSquare size={20} />, label: "Latihan Soal", to: "/quiz" },
    ];

    const getIsActive = (path) => {
        if (path === "/") return location.pathname === "/";
        return location.pathname.startsWith(path);
    };

    return (
        <>
            {/* --- 1. MOBILE HEADER BAR --- */}
            <div className="md:hidden fixed top-0 left-0 w-full h-16 bg-white border-b border-gray-200 z-40 flex items-center px-4 shadow-sm">
                <button
                    onClick={() => setIsOpen(true)}
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-md"
                >
                    <Menu size={24} />
                </button>
                <span className="ml-4 font-bold text-lg text-gray-800">VToeic</span>
            </div>

            {/* --- 2. Overlay Gelap --- */}
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-black bg-opacity-50 z-50 md:hidden"
                    onClick={() => setIsOpen(false)}
                ></div>
            )}

            {/* --- 3. Sidebar Drawer --- */}
            <div 
                className={`
                    w-64 bg-white h-screen flex flex-col border-r fixed top-0 left-0 z-[60]
                    transition-transform duration-300 ease-in-out
                    ${isOpen ? "translate-x-0" : "-translate-x-full"} 
                    md:translate-x-0 
                `}
            >
                {/* Header Sidebar */}
                <div className="h-16 flex items-center justify-between px-6 border-b border-gray-100">
                    <span className="text-xl font-bold text-gray-800">VToeic</span>
                    <button 
                        onClick={() => setIsOpen(false)} 
                        className="md:hidden p-1 text-gray-500 hover:bg-gray-100 rounded"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Navigasi Utama */}
                <nav className="grow p-4 overflow-y-auto">
                    {navItems.map((item) => {
                        const isActive = getIsActive(item.to);
                        return (
                            <Link
                                key={item.to}
                                to={item.to}
                                onClick={() => setIsOpen(false)}
                                className={`flex items-center p-3 my-1 rounded-lg cursor-pointer transition-colors ${
                                    isActive
                                        ? "bg-blue-100 text-blue-700 font-semibold"
                                        : "text-gray-600 hover:bg-gray-50"
                                }`}
                            >
                                {item.icon}
                                <span className="ml-3">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Informasi Pengguna & Logout */}
                <div className="p-4 border-t bg-white">
                    <p className="text-sm font-semibold text-gray-800 truncate">
                        {userInfo.name || "Loading..."}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{userInfo.nisn || "N/A"}</p>
                    
                    {/* Tombol Logout */}
                    <button 
                        onClick={handleLogout} 
                        className="flex items-center justify-center w-full mt-4 py-2 px-3 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                        <LogOut size={16} className="mr-2" />
                        Keluar
                    </button>
                </div>
            </div>
        </>
    );
};

export default Sidebar;