import { useEffect, useState } from "react";
import {
  Home,
  User,
  BookOpen,
  Headset,
  CheckSquare,
  Clock,
  Edit,
} from "lucide-react";
import api from "../api";

// --- Komponen Pembantu: Header Banner ---
const HeaderBanner = () => {
  return (
    // UBAH: h-40 menjadi h-auto min-h-[160px] agar fleksibel
    // UBAH: p-8 menjadi p-6 md:p-8
    <div className="relative bg-black text-white p-6 md:p-8 rounded-xl overflow-hidden mb-6 md:mb-8 shadow-lg min-h-[160px] flex items-center">
      {/* Wave dan background abstrak */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(135deg, #2b3137 0%, #1a1e22 100%)",
        }}
      ></div>

      {/* Ilustrasi abstrak di pojok kanan atas - Hidden di layar sangat kecil jika mengganggu text */}
      <div className="absolute top-0 right-0 w-32 md:w-48 h-full overflow-hidden opacity-60 md:opacity-100 pointer-events-none">
        <svg viewBox="0 0 500 200" className="w-full h-full">
          <path
            d="M0,80 C150,20 350,140 500,100 L500,0 L0,0 Z"
            style={{ fill: "#1a1e22" }}
          ></path>
          <circle
            cx="450"
            cy="50"
            r="10"
            fill="#FF0000"
            className="opacity-80"
          ></circle>
          <rect
            x="420"
            y="35"
            width="40"
            height="30"
            rx="5"
            fill="#FF0000"
            transform="rotate(30 440 50)"
          ></rect>
          <rect
            x="430"
            y="40"
            width="100"
            height="15"
            rx="5"
            fill="#FF0000"
            transform="rotate(30 480 40)"
          ></rect>
        </svg>
      </div>

      {/* Konten Text */}
      <div className="relative z-10 max-w-[80%]">
        <span className="text-xs md:text-sm font-light opacity-80">Beranda</span>
        {/* UBAH: Ukuran font responsive */}
        <h2 className="text-xl md:text-3xl font-bold mt-1 leading-tight">
          it's time to take action,<br />
          not just dream.
        </h2>
      </div>
    </div>
  );
};

// --- Komponen Pembantu: Materi Card Kecil ---
const MaterialStatusCard = ({ title, icon, color, total, completed }) => {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const IconComponent = icon;

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between h-28 md:h-32">
      <div>
        <div className="text-gray-500 text-xs md:text-sm font-semibold mb-1 md:mb-2">
          {title}
        </div>
        <div className="text-xl md:text-2xl font-bold text-gray-800">
          {completed}/{total}
        </div>
        <div className="text-[10px] md:text-xs text-gray-500 mt-1">
          {percentage}% selesai
        </div>
      </div>
      
      {/* Icon size responsive */}
      <div
        className={`w-14 h-14 md:w-20 md:h-20 rounded-full bg-blue-50/50 flex items-center justify-center text-2xl md:text-4xl text-blue-400`}
      >
        <IconComponent size={28} className="md:w-10 md:h-10" />
      </div>
    </div>
  );
};

// --- Komponen Utama: Dashboard ---
const Dashboard = () => {
  const [profile, setProfile] = useState({
    name: "",
    nisn: "",
    jurusan: "",
    kelas: "",
  });
  const [materialStats, setMaterialStats] = useState({
    listening: { total: 0, completed: 0 },
    reading: { total: 0, completed: 0 },
  });
  const [progressData, setProgressData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get("/dashboard");
        if (res.data.success) {
          setProfile(res.data.profile);
          setMaterialStats(res.data.materialStats);
          setProgressData(res.data.progressOverview || []);
        }
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <p className="text-gray-600 animate-pulse">Memuat data dashboard...</p>
      </div>
    );
  }

  return (
    // UBAH: p-8 menjadi p-4 md:p-8 agar tidak terlalu lebar paddingnya di HP
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 pb-20">
      {/* 1. Header Banner */}
      <HeaderBanner />

      {/* Konten Utama */}
      {/* UBAH: gap-8 menjadi gap-6 untuk kerapatan mobile */}
      <div className="grid grid-cols-12 gap-6 lg:gap-8">
        
        {/* Kolom Kiri: Profil Detail */}
        {/* Tetap col-span-12 di mobile, lg:col-span-7 di desktop */}
        <div className="col-span-12 lg:col-span-7 bg-white p-5 md:p-6 rounded-xl shadow-md h-fit">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg md:text-xl font-semibold text-gray-800 break-words">
                {profile.name || "Loading..."}
              </h3>
              <p className="text-sm md:text-base text-gray-500 mb-4 md:mb-6">
                {profile.nisn || "N/A"}
              </p>
            </div>
            <div className="p-2 bg-gray-100 rounded-full">
                <User size={24} className="text-gray-600" />
            </div>
          </div>
          
          <hr className="mb-4 border-gray-100" />

          {/* Form Detail */}
          <div className="space-y-4">
            {/* Jurusan */}
            <div>
              <label className="block text-xs md:text-sm font-medium text-gray-500">
                Jurusan
              </label>
              <div className="flex justify-between items-center border-b border-gray-100 py-2">
                <span className="text-sm md:text-base text-gray-700 font-medium">
                  {profile.jurusan || "N/A"}
                </span>
              </div>
            </div>

            {/* Kelas */}
            <div>
              <label className="block text-xs md:text-sm font-medium text-gray-500">
                Kelas
              </label>
              <div className="flex justify-between items-center border-b border-gray-100 py-2">
                <span className="text-sm md:text-base text-gray-700 font-medium">
                  {profile.kelas || "N/A"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Status Materi */}
        {/* UBAH: Di tablet (md) kita buat grid 2 kolom, di desktop (lg) balik 1 kolom vertical */}
        <div className="col-span-12 lg:col-span-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4 h-fit">
          <MaterialStatusCard
            title="Listening"
            icon={Headset}
            color="blue"
            total={materialStats.listening.total}
            completed={materialStats.listening.completed}
          />
          <MaterialStatusCard
            title="Reading"
            icon={BookOpen}
            color="red"
            total={materialStats.reading.total}
            completed={materialStats.reading.completed}
          />
        </div>
      </div>

      {/* 2. Progress Overview */}
      <div className="mt-8">
        <h3 className="text-lg md:text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Clock size={20} />
          Progress Overview
        </h3>

        {progressData.length > 0 ? (
          <>
            {/* TAMPILAN DESKTOP (TABEL BIASA) - Hidden di Mobile */}
            <div className="hidden md:block overflow-hidden rounded-xl shadow-md border border-gray-100">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-blue-50/50 text-blue-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider">
                      Subchapter
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider">
                      Score
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider">
                      Completion
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider">
                      Last attempt
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {progressData.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {item.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.subchapter}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.score}
                      </td>
                      <td
                        className="px-6 py-4 whitespace-nowrap text-sm font-semibold"
                        style={{
                          color:
                            item.completion === "100%"
                              ? "#10B981"
                              : "#2563EB",
                        }}
                      >
                        {item.completion}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.lastAttempt}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* TAMPILAN MOBILE (CARD VIEW) - Visible hanya di Mobile */}
            <div className="md:hidden space-y-4">
              {progressData.map((item, index) => (
                <div key={index} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                        <span className="text-xs font-bold uppercase text-blue-600 tracking-wider bg-blue-50 px-2 py-1 rounded">
                            {item.category}
                        </span>
                        <h4 className="font-semibold text-gray-800 mt-2">{item.subchapter}</h4>
                    </div>
                    <div className="text-right">
                        <span className={`text-sm font-bold ${item.completion === "100%" ? "text-green-500" : "text-blue-600"}`}>
                            {item.completion}
                        </span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-end mt-4 pt-3 border-t border-gray-50">
                    <div>
                        <p className="text-xs text-gray-400">Score</p>
                        <p className="font-medium text-gray-700">{item.score}</p>
                    </div>
                    <div className="text-right">
                         <p className="text-xs text-gray-400">Terakhir</p>
                         <p className="text-xs text-gray-600">{item.lastAttempt}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-8 text-center">
            <p className="text-gray-500">
              Belum ada progress. Mulai kerjakan latihan untuk melihat progress
              Anda!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;