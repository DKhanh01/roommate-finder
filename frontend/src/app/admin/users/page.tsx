
"use client";

import { useEffect, useMemo, useState } from "react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

type Account = {
  id: number;
  fullName: string;
  email: string;
  role: string;
};

export default function ManageAccounts() {
  const [activeTab, setActiveTab] = useState<"USER" | "ADMIN">("USER");
  const [data, setData] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  async function fetchData() {
    setLoading(true);
    setError("");

    try {
      const endpoint =
        activeTab === "USER" ? "/admin/users" : "/admin/admins";

      const res = await api.get(endpoint);
      setData(res.data);
    } catch {
      setError("Không thể tải danh sách tài khoản.");
      setData([]);
    } finally {
      setLoading(false);
    }
  }


  async function deleteAccount(id: number) {
    if (user?.id === id) return;

    if (!confirm("Bạn có chắc chắn muốn xóa tài khoản này? Tất cả phòng do tài khoản đăng cũng sẽ bị xóa.")) {
      return;
    }

    try {
      await api.delete(`/admin/${id}`);
      setData((prev) => prev.filter((item) => item.id !== id));
      alert("Xóa tài khoản thành công!");
    } catch (error: any) {
      console.error("Delete account error:", error.response?.data || error);

      alert(
        error.response?.data?.message || "Không thể xóa tài khoản."
      );
    }
  }


  const filteredData = useMemo(() => {
    const keyword = search.toLowerCase();

    return data.filter(
      (item) =>
        item.email.toLowerCase().includes(keyword) ||
        String(item.id).includes(keyword)
    );
  }, [data, search]);

  const isUserTab = activeTab === "USER";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
          Quản lý tài khoản
        </h1>
        <p className="text-gray-500 mt-1">
          Quản lý tài khoản người dùng và quản trị viên trên hệ thống.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Tổng tài khoản người dùng</p>
            <span className="text-2xl">👤</span>
          </div>
          <p className="text-3xl font-bold text-blue-600 mt-2">
            {isUserTab ? data.length : "-"}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Tổng quản trị viên</p>
            <span className="text-2xl">🛡️</span>
          </div>
          <p className="text-3xl font-bold text-purple-600 mt-2">
            {!isUserTab ? data.length : "-"}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Danh sách tài khoản
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Có {filteredData.length} tài khoản được tìm thấy
            </p>
          </div>

          <button
            onClick={fetchData}
            className="px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition"
          >
            Làm mới
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <button
            onClick={() => setActiveTab("USER")}
            className={`px-5 py-2.5 rounded-lg font-medium transition ${
              isUserTab
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            Người dùng
          </button>

          <button
            onClick={() => setActiveTab("ADMIN")}
            className={`px-5 py-2.5 rounded-lg font-medium transition ${
              !isUserTab
                ? "bg-purple-600 text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            Quản trị viên
          </button>
        </div>

        <div className="relative mb-5">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            🔍
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo email hoặc ID..."
            className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
          />
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-gray-500">
            Đang tải danh sách tài khoản...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px]">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-sm">
                  <th className="text-left p-4 font-semibold">ID</th>
                  <th className="text-left p-4 font-semibold">Tên người dùng</th>
                  <th className="text-left p-4 font-semibold">Email</th>
                  <th className="text-center p-4 font-semibold">Vai trò</th>
                  <th className="text-center p-4 font-semibold">Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {filteredData.map((item) => {
                  const isCurrentUser = user?.id === item.id;

                  return (
                    <tr
                      key={item.id}
                      className="border-t border-gray-100 hover:bg-gray-50 transition"
                    >
                      <td className="p-4 text-gray-500">#{item.id}</td>

                      <td className="p-4 font-medium text-gray-800">
                        {item.fullName }
                        {isCurrentUser && (
                          <span className="ml-2 text-xs text-gray-400">(Bạn)</span>
                        )}
                      </td>

                      <td className="p-4 font-medium text-gray-800">
                        {item.email}
                        {isCurrentUser && (
                          <span className="ml-2 text-xs text-gray-400">
                            (Bạn)
                          </span>
                        )}
                      </td>

                      <td className="p-4 text-center">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            item.role === "ADMIN"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {item.role === "ADMIN" ? "Quản trị viên" : "Người dùng"}
                        </span>
                      </td>

                      <td className="p-4 text-center">
                        <button
                          onClick={() => deleteAccount(item.id)}
                          disabled={isCurrentUser}
                          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${
                            isCurrentUser
                              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                              : "bg-red-50 text-red-600 hover:bg-red-100"
                          }`}
                        >
                          {isCurrentUser ? "Tài khoản của bạn" : "Xóa"}
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-gray-500">
                      Không tìm thấy tài khoản nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
