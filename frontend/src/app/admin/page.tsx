
"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

type DashboardStats = {
  totalUsers: number;
  totalAdmins: number;
  totalRooms: number;
  activeRooms: number;
  inactiveRooms: number;
  rentingRooms: number;
  recentUsers: {
    id: number;
    fullName: string;
    email: string;
    createdAt: string;
  }[];
  recentRooms: {
    id: number;
    title: string;
    price: number;
    isActive: boolean;
    createdAt: string;
    user: {
      fullName: string;
    };
  }[];
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/stats")
      .then((res) => setStats(res.data))
      .catch((err) => {
        setError(err.response?.data?.message || "Không thể tải dữ liệu");
      })
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("vi-VN");

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("vi-VN").format(price) + " đ";

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="text-sm text-gray-500">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
        <p className="text-lg font-semibold text-red-600">
          Không thể tải Dashboard
        </p>
        <p className="mt-2 text-sm text-gray-500">
          {error || "Đã xảy ra lỗi"}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Thử lại
        </button>
      </div>
    );
  }

  const cards = [
    {
      title: "Tổng người dùng",
      value: stats.totalUsers,
      icon: "👥",
      color: "blue",
      description: "Tài khoản người dùng",
    },
    {
      title: "Quản trị viên",
      value: stats.totalAdmins,
      icon: "🛡️",
      color: "purple",
      description: "Tài khoản quản trị",
    },
    {
      title: "Tổng bài đăng",
      value: stats.totalRooms,
      icon: "🏠",
      color: "indigo",
      description: "Bài đăng phòng trọ",
    },
    {
      title: "Đang hiển thị",
      value: stats.activeRooms,
      icon: "🌐",
      color: "green",
      description: "Bài đăng công khai",
    },
    {
      title: "Đã ẩn",
      value: stats.inactiveRooms,
      icon: "🙈",
      color: "red",
      description: "Bài đăng không công khai",
    },
    {
      title: "Đang cho thuê",
      value: stats.rentingRooms,
      icon: "🔑",
      color: "orange",
      description: "Phòng đang được thuê",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-blue-800 p-7 text-white shadow-lg md:p-9">
        <div className="relative z-10">
          <div className="mb-3 flex items-center gap-2">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-blue-100">
              ADMIN PANEL
            </span>
            <span className="flex items-center gap-1.5 text-xs text-blue-100">
              <span className="h-2 w-2 rounded-full bg-green-400" />
              Hệ thống hoạt động
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Tổng quan hệ thống
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/80">
            Chào mừng đến với trang quản trị Roommate Finder.
            Theo dõi người dùng và hoạt động đăng tin phòng trọ tại đây.
          </p>
        </div>

        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full border-[35px] border-white/5" />
      </div>

      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Thống kê tổng quan
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Các số liệu chính của hệ thống
            </p>
          </div>
          <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
            Tổng quan
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <StatCard key={card.title} {...card} />
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 2xl:grid-cols-2">
        <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 p-5 md:p-6">
            <div>
              <h2 className="font-bold text-gray-800">
                Người dùng mới nhất
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Những tài khoản vừa tham gia
              </p>
            </div>
            <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
              {stats.recentUsers.length} tài khoản
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="whitespace-nowrap px-5 py-4 font-semibold">Người dùng</th>
                  <th className="whitespace-nowrap px-5 py-4 font-semibold">Email</th>
                  <th className="whitespace-nowrap px-5 py-4 font-semibold">Ngày tham gia</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-gray-50 transition hover:bg-blue-50/40 last:border-0"
                  >
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                          {user.fullName?.charAt(0).toUpperCase() || "U"}
                        </div>
                        <span className="font-semibold text-gray-800">
                          {user.fullName}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                      {user.email}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                      {formatDate(user.createdAt)}
                    </td>
                  </tr>
                ))}

                {stats.recentUsers.length === 0 && (
                  <tr>
                    <td colSpan={3} className="p-8 text-center text-gray-400">
                      Chưa có người dùng
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 p-5 md:p-6">
            <div>
              <h2 className="font-bold text-gray-800">
                Phòng mới đăng
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Những bài đăng phòng gần đây
              </p>
            </div>
            <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700">
              {stats.recentRooms.length} bài đăng
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="whitespace-nowrap px-5 py-4 font-semibold">Tên phòng</th>
                  <th className="whitespace-nowrap px-5 py-4 font-semibold">Giá thuê</th>
                  <th className="whitespace-nowrap px-5 py-4 font-semibold">Người đăng</th>
                  <th className="whitespace-nowrap px-5 py-4 font-semibold">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentRooms.map((room) => (
                  <tr
                    key={room.id}
                    className="border-b border-gray-50 transition hover:bg-blue-50/40 last:border-0"
                  >
                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-800">
                      {room.title}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-700">
                      {formatPrice(room.price)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                      {room.user?.fullName || "Không xác định"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        room.isActive
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          room.isActive ? "bg-green-500" : "bg-red-500"
                        }`} />
                        {room.isActive ? "Đang hiển thị" : "Đã ẩn"}
                      </span>
                    </td>
                  </tr>
                ))}

                {stats.recentRooms.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-gray-400">
                      Chưa có bài đăng phòng
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <p className="pb-2 text-center text-xs text-gray-400">
        Roommate Finder Admin Dashboard
      </p>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
  description,
}: {
  title: string;
  value: number;
  icon: string;
  color: string;
  description: string;
}) {
  const styles: Record<string, {
    icon: string;
    border: string;
    badge: string;
  }> = {
    blue: {
      icon: "bg-blue-50 text-blue-600",
      border: "hover:border-blue-200",
      badge: "bg-blue-50 text-blue-700",
    },
    purple: {
      icon: "bg-purple-50 text-purple-600",
      border: "hover:border-purple-200",
      badge: "bg-purple-50 text-purple-700",
    },
    indigo: {
      icon: "bg-indigo-50 text-indigo-600",
      border: "hover:border-indigo-200",
      badge: "bg-indigo-50 text-indigo-700",
    },
    green: {
      icon: "bg-green-50 text-green-600",
      border: "hover:border-green-200",
      badge: "bg-green-50 text-green-700",
    },
    red: {
      icon: "bg-red-50 text-red-600",
      border: "hover:border-red-200",
      badge: "bg-red-50 text-red-700",
    },
    orange: {
      icon: "bg-orange-50 text-orange-600",
      border: "hover:border-orange-200",
      badge: "bg-orange-50 text-orange-700",
    },
  };

  const style = styles[color] || styles.blue;

  return (
    <div className={`rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md ${style.border}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-gray-800">
            {value.toLocaleString("vi-VN")}
          </p>
          <p className="mt-2 text-xs text-gray-400">{description}</p>
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl ${style.icon}`}>
          {icon}
        </div>
      </div>

      <div className="mt-5 border-t border-gray-100 pt-3">
        <span className={`rounded-md px-2 py-1 text-xs font-medium ${style.badge}`}>
          Thống kê hệ thống
        </span>
      </div>
    </div>
  );
}
