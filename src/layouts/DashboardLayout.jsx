import Sidebar from "../components/Sidebar";
import { Outlet } from "react-router-dom";

const DashboardLayout = () => {
    return (
        // PERUBAHAN DI SINI:
        // Tambahkan 'pt-16' (padding top 64px) agar konten turun ke bawah di HP
        // Tambahkan 'md:pt-0' agar di Laptop padding top-nya hilang (kembali normal)
        <div className="min-h-screen bg-gray-50 pl-0 md:pl-64 pt-16 md:pt-0 transition-all duration-300">
            
            <Sidebar />
            
            {/* Konten Utama */}
            <div className="w-full">
                <Outlet />
            </div>
        </div>
    );
};

export default DashboardLayout;