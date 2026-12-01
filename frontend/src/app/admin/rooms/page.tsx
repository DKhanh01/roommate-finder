
"use client";

import { useEffect, useMemo, useState } from "react";
import api from "@/lib/api";

type Room = {
  id: number;
  title: string;
  price: number;
  isActive: boolean;
  isRenting: boolean;
  user?: {
    fullName: string;
  };
};

export default function AdminRooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchRooms();
  }, []);

  async function fetchRooms() {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/admin/rooms");
      setRooms(res.data);
    } catch {
      setError("Không thể tải danh sách phòng.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleRoom(id: number) {
    try {
      await api.patch(`/admin/rooms/${id}/toggle`);

      setRooms((prev) =>
        prev.map((room) =>
          room.id === id
            ? { ...room, isActive: !room.isActive }
            : room
        )
      );
    } catch {
      alert("Không thể thay đổi trạng thái phòng.");
    }
  }

  async function deleteRoom(id: number) {
    if (!confirm("Bạn có chắc chắn muốn xóa phòng này vĩnh viễn?")) return;

    try {
      await api.delete(`/admin/rooms/${id}`);
      setRooms((prev) => prev.filter((room) => room.id !== id));
    } catch {
      alert("Không thể xóa phòng.");
    }
  }

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        room.title.toLowerCase().includes(keyword) ||
        String(room.id).includes(keyword);

      const matchesFilter =
        filter === "ALL" ||
        (filter === "ACTIVE" && room.isActive) ||
        (filter === "HIDDEN" && !room.isActive);

      return matchesSearch && matchesFilter;
    });
  }, [rooms, search, filter]);

  const activeRooms = rooms.filter((room) => room.isActive).length;
  const hiddenRooms = rooms.filter((room) => !room.isActive).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
          Quản lý phòng trọ
        </h1>
        <p className="text-gray-500 mt-1">
          Quản lý và kiểm soát các tin đăng phòng trọ trên hệ thống.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Tổng số phòng</p>
          <p className="text-3xl font-bold text-gray-800 mt-2">
            {rooms.length}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Đang hiển thị</p>
          <p className="text-3xl font-bold text-green-600 mt-2">
            {activeRooms}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Đang ẩn</p>
          <p className="text-3xl font-bold text-red-500 mt-2">
            {hiddenRooms}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Danh sách phòng
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Có {filteredRooms.length} phòng được tìm thấy
            </p>
          </div>

          <button
            onClick={fetchRooms}
            className="px-4 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition"
          >
            Làm mới
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              🔍
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên phòng hoặc ID..."
              className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-4 py-2.5 outline-none focus:border-blue-400 bg-white"
          >
            <option value="ALL">Tất cả phòng</option>
            <option value="ACTIVE">Đang hiển thị</option>
            <option value="HIDDEN">Đang ẩn</option>
          </select>
        </div>

        {error && (
          <div className="text-red-600 bg-red-50 p-4 rounded-lg mb-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-gray-500">
            Đang tải danh sách phòng...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px]">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-sm">
                  <th className="text-left p-4 font-semibold">ID</th>
                  <th className="text-left p-4 font-semibold">Tên phòng</th>
                  <th className="text-left p-4 font-semibold">Người đăng</th>
                  <th className="text-left p-4 font-semibold">Giá thuê</th>
                  <th className="text-center p-4 font-semibold">Trạng thái</th>
                  <th className="text-center p-4 font-semibold">Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {filteredRooms.map((room) => (
                  <tr
                    key={room.id}
                    className="border-t border-gray-100 hover:bg-gray-50 transition"
                  >
                    <td className="p-4 text-gray-500">#{room.id}</td>

                    <td className="p-4 font-medium text-gray-800">
                      {room.title}
                    </td>

                    <td className="p-4 text-gray-600">
                      {room.user?.fullName || "Không rõ"}
                    </td>

                   <td className="p-4 text-gray-700">
                      {room.price != null
                        ? `${Number(room.price).toLocaleString("vi-VN")} đ`
                        : "Chưa cập nhật"}
                    </td>

                    <td className="p-4 text-center">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          room.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {room.isActive ? "Đang hiển thị" : "Đang ẩn"}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => toggleRoom(room.id)}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium text-white transition ${
                            room.isActive
                              ? "bg-orange-500 hover:bg-orange-600"
                              : "bg-blue-600 hover:bg-blue-700"
                          }`}
                        >
                          {room.isActive ? "Ẩn" : "Hiện"}
                        </button>

                        <button
                          onClick={() => deleteRoom(room.id)}
                          className="px-3 py-1.5 rounded-lg text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 transition"
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredRooms.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-500">
                      Không tìm thấy phòng nào.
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
