import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { type MenuItem, type OrderResponses } from "../../../types/cafe";
import Button from "../../ui/Button";
import { Link } from "react-router-dom";
import { useState } from "react";

const Orders = () => {
  const [page, setPage] = useState<number>(1);
  const token = localStorage.getItem("auth");
  const params = new URLSearchParams();
  params.append("page", page.toString());
  // console.log(token);
  const navigate = useNavigate();
  const getOrders = async () => {
    const responses = await fetch(
      `https://wpu-cafe.vercel.app/api/orders${params ? `?${params.toString()}` : ""}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (!responses.ok) {
      if (responses.status === 401) {
        localStorage.removeItem("auth");
        navigate("/login");
      }
      throw new Error(`HTTP Error! status: ${responses.status}`);
    }
    return responses.json();
  };

  const getNameById = async () => {
    const responses = await fetch(
      "https://wpu-cafe.vercel.app/api/menu?pageSize=50",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (!responses.ok) {
      throw new Error(`HTTP Error! status: ${responses.status}`);
    }
    return responses.json();
  };
  const proceedOrder = async (orderId: string) => {
    const responses = await fetch(
      `https://wpu-cafe.vercel.app/api/orders/${orderId}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "COMPLETED" }),
      },
    );

    if (!responses.ok) {
      throw new Error(`HTTP Error! status: ${responses.status}`);
    }
    return responses.json();
  };

  const { data } = useQuery<OrderResponses>({
    queryKey: ["orders", page],
    queryFn: getOrders,
    enabled: !!token,
  });

  const { data: allMenusData } = useQuery<MenuItem>({
    queryKey: ["menus", "all"],
    queryFn: getNameById,
  });
  console.log(data);
  const queryClient = useQueryClient();
  const { mutate, isPending, variables } = useMutation({
    mutationFn: proceedOrder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),
  });

  const menuName = new Map(allMenusData?.data.map((m) => [m.id, m.name]));
  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#3E2723] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#6F4E37] bg-white/80 hover:bg-white border border-[#D7CCC8] px-3.5 py-2 rounded-xl shadow-sm transition-all active:scale-95"
          >
            <span>&larr;</span>
            <span>Kembali ke Menu</span>
          </Link>
        </div>
        {/* Header Halaman */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8D6E63]">
              WPU Café Dashboard
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#3E2723] mt-1 tracking-tight">
              Orders Management
            </h1>
            <div className="w-16 h-1 bg-[#6F4E37] mt-3 rounded-full" />
          </div>

          <div className="inline-flex items-center gap-2 bg-white/80 border border-[#D7CCC8] px-4 py-2 rounded-xl shadow-sm self-start sm:self-auto">
            <span className="text-xs font-medium uppercase tracking-wider text-[#8D6E63]">
              Total Orders:
            </span>
            <span className="text-sm font-bold text-[#6F4E37]">
              {data?.metadata.total ?? 0}
            </span>
          </div>
        </div>

        {/* Grid Daftar Kartu Pesanan */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data?.data.map((order) => {
            const isCompleted = order.status === "COMPLETED";
            const isCurrentPending = isPending && variables === order.id;

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-[#EFEBE9] shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col justify-between"
              >
                <div>
                  {/* Zona A & B: Identitas Pelanggan, Meja, Waktu & Badge Status */}
                  <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EFEBE9]">
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="text-lg font-bold text-[#3E2723]">
                          {order.customer_name}
                        </h3>
                        <span className="text-xs font-semibold text-[#6F4E37] bg-[#FAF6F0] border border-[#D7CCC8] px-2.5 py-0.5 rounded-full">
                          Table No. {order.table_number}
                        </span>
                      </div>
                      <p className="text-xs text-[#8D6E63] mt-1">
                        Ordered at:{" "}
                        {new Date(order.created_at).toLocaleString("id-ID")}
                      </p>
                    </div>

                    {/* Badge Status Dinamis */}
                    <span
                      className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shrink-0 ${
                        isCompleted
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  {/* Zona C: Rincian Item Cart */}
                  <div className="py-4 space-y-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#8D6E63]">
                      Items ({order.cart.length})
                    </p>
                    <div className="space-y-2">
                      {order.cart.map((item, index) => (
                        <div
                          key={`${item.menuItemId}-${index}`}
                          className="bg-[#FAF6F0] border border-[#EFEBE9] rounded-xl px-3.5 py-2.5 text-sm"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs text-[#5D4037] truncate">
                              {/* {item.menuItemId} */}
                              {menuName.get(item.menuItemId) ?? item.menuItemId}
                            </span>
                            <span className="font-bold text-[#6F4E37] bg-white border border-[#D7CCC8] px-2 py-0.5 rounded-lg text-xs shrink-0">
                              {item.quantity}x
                            </span>
                          </div>
                          {item.notes && (
                            <p className="text-xs text-[#8D6E63] italic mt-1">
                              Notes: {item.notes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Zona D: Total Harga & Tombol Aksi */}
                <div className="pt-4 border-t border-[#EFEBE9] flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#8D6E63] font-medium">
                      Total
                    </p>
                    <h3 className="text-xl font-bold text-[#6F4E37]">
                      {order.total}K IDR
                    </h3>
                  </div>
                  {!isCompleted ? (
                    <Button
                      type="button"
                      name={
                        isCurrentPending ? "Memproses..." : "Selesaikan Pesanan"
                      }
                      classname="px-4 py-2.5 rounded-xl bg-[#6F4E37] text-[#FAF6F0] text-xs font-semibold shadow-sm disabled:bg-[#D7CCC8] disabled:text-[#8D6E63] disabled:cursor-not-allowed hover:bg-[#5A3E2B] active:scale-95 transition-all cursor-pointer"
                      onClick={() => mutate(order.id)}
                    />
                  ) : (
                    <span className="text-xs font-medium text-emerald-700">
                      ✓ Pesanan Selesai
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex items-center justify-center gap-4 mt-10">
        <Button
          name={"<"}
          type={"button"}
          onClick={() => setPage((prev) => prev - 1)}
          disabled={page <= 1}
          classname="w-10 h-10 flex items-center justify-center rounded-xl bg-[#6F4E37] text-[#FAF6F0] font-bold shadow-sm hover:bg-[#5A3E2B] active:scale-95 transition-all cursor-pointer disabled:bg-[#D7CCC8] disabled:text-[#8D6E63] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
        />

        <span className="text-sm font-medium text-[#3E2723] bg-white/80 px-4 py-2 rounded-xl border border-[#D7CCC8] shadow-sm">
          Page <span className="font-bold text-[#6F4E37]">{page}</span> of{" "}
          <span className="font-bold text-[#6F4E37]">
            {data?.metadata.totalPages ?? 1}
          </span>
        </span>

        <Button
          name={">"}
          type={"button"}
          onClick={() => setPage((prev) => prev + 1)}
          disabled={page >= (data?.metadata.totalPages ?? 1)}
          classname="w-10 h-10 flex items-center justify-center rounded-xl bg-[#6F4E37] text-[#FAF6F0] font-bold shadow-sm hover:bg-[#5A3E2B] active:scale-95 transition-all cursor-pointer disabled:bg-[#D7CCC8] disabled:text-[#8D6E63] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
        />
      </div>
    </div>
  );
};
export default Orders;
