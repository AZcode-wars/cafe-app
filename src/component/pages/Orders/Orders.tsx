import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type MenuItem, type OrderResponses } from "../../../types/cafe";
import Button from "../../ui/Button";
import { Link } from "react-router-dom";
import { useState } from "react";
import fetchData from "../../../services/api";
import type { CartItem } from "../../../types/cafe";
import type { createOrder } from "../../../types/cafe";

const Orders = () => {
  const [page, setPage] = useState<number>(1);
  const [customerName, setCustomerName] = useState<string>("");
  const [tableNumber, setTableNumber] = useState<number>(1);
  const [cart, setCart] = useState<CartItem[]>([
    {
      menuItemId: "",
      quantity: 1,
      notes: "",
    },
  ]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const token = localStorage.getItem("auth");
  const params = new URLSearchParams();
  params.append("page", page.toString());
  // console.log(token);

  const proceedOrder = async (orderId: string) =>
    fetchData({
      endpoint: `/orders/${orderId}`,
      options: {
        method: "PUT",
        body: JSON.stringify({ status: "COMPLETED" }),
      },
    });

  const createOrder = async ({
    customerName,
    tableNumber,
    cart,
  }: createOrder) =>
    fetchData({
      endpoint: `/orders`,
      options: {
        method: "POST",
        body: JSON.stringify({ customerName, tableNumber, cart }),
      },
    });

  const deleteOrder = async (orderId: string) => {
    fetchData({
      endpoint: `/orders/${orderId}`,
      options: {
        method: "DELETE",
      },
    });
  };
  const { data } = useQuery<OrderResponses>({
    queryKey: ["orders", page],
    queryFn: () =>
      fetchData<OrderResponses>({
        endpoint: `/orders?${params ? `${params.toString()}` : ""}`,
      }),
    enabled: !!token,
  });

  const { data: allMenusData } = useQuery<MenuItem>({
    queryKey: ["menus", "all"],
    queryFn: () =>
      fetchData<MenuItem>({
        endpoint: `/menu?pageSize=50`,
      }),
  });
  const queryClient = useQueryClient();
  const { mutate, isPending, variables } = useMutation({
    mutationFn: proceedOrder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),
  });

  const { mutate: createOrderMutate, isPending: isCreating } = useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      setCustomerName("");
      setTableNumber(1);
      setCart([
        {
          menuItemId: "",
          quantity: 1,
          notes: "",
        },
      ]);
      setIsModalOpen(false);
    },
  });
  const {
    mutate: deleteOrderMutate,
    isPending: isDeleting,
    variables: deletingOrderId,
  } = useMutation({
    mutationFn: deleteOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      !customerName.trim() ||
      cart.some((item) => item.menuItemId === "") ||
      tableNumber <= 0
    ) {
      alert("Mohon lengkapi data!");
      return;
    }
    createOrderMutate({
      customerName: customerName,
      tableNumber: tableNumber,
      cart,
    });
  };
  const menuName = new Map(allMenusData?.data.map((m) => [m.id, m.name]));
  const handleAddCartItem = () => {
    setCart((prev) => [
      ...prev,
      {
        menuItemId: "",
        quantity: 1,
        notes: "",
      },
    ]);
  };
  const handleRemoveCartItem = (indexToRemove: number) => {
    setCart((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, index) => index !== indexToRemove);
    });
  };
  const handleUpdateCartItem = (
    indexToUpdate: number,
    field: keyof CartItem,
    value: string | number,
  ) => {
    setCart((prev) =>
      prev.map((item, index) => {
        if (index === indexToUpdate) {
          return { ...item, [field]: value };
        }
        return item;
      }),
    );
  };

  const handleDeleteOrder = (orderId: string, customerName: string) => {
    const confirm = window.confirm(
      `Yakin ingin menghapus pesanan atas nama ${customerName}?`,
    );
    if (confirm) deleteOrderMutate(orderId);
  };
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
            <Button
              onClick={() => setIsModalOpen(true)}
              name={"+ Tambah Order"}
              classname="inline-flex items-center gap-2 bg-white/80 border border-[#D7CCC8] px-4 py-2 rounded-xl shadow-sm self-start sm:self-auto hover:cursor-pointer"
            ></Button>
          </div>
        </div>

        {/* Grid Daftar Kartu Pesanan */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data?.data.map((order) => {
            const isCompleted = order.status === "COMPLETED";
            const isCurrentPending = isPending && variables === order.id;
            const isCurrentDeleting =
              isDeleting && deletingOrderId === order.id;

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
                    <div className="flex items-center gap-2 flex-wrap justify-end">
                      <Button
                        type="button"
                        name={
                          isCurrentPending
                            ? "Memproses..."
                            : "Selesaikan Pesanan"
                        }
                        disabled={isCurrentPending}
                        classname="px-4 py-2.5 rounded-xl bg-[#6F4E37] text-[#FAF6F0] text-xs font-semibold shadow-sm disabled:bg-[#D7CCC8] disabled:text-[#8D6E63] disabled:cursor-not-allowed hover:bg-[#5A3E2B] active:scale-95 transition-all cursor-pointer"
                        onClick={() => mutate(order.id)}
                      />
                      <Button
                        type="button"
                        name={isCurrentDeleting ? "Menghapus..." : "Hapus"}
                        disabled={isCurrentDeleting || isCurrentPending}
                        onClick={() =>
                          handleDeleteOrder(order.id, order.customer_name)
                        }
                        classname="px-3.5 py-2.5 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-semibold hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition-all cursor-pointer"
                      />
                    </div>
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
      {/* 2. Taruh blok Modal ini di bagian paling bawah return (...) di Orders.tsx */}
      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl border border-[#EFEBE9] shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6"
          >
            {/* Header Modal */}
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#EFEBE9]">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8D6E63]">
                  WPU Café POS
                </span>
                <h2 className="text-xl font-bold text-[#3E2723]">
                  Buat Pesanan Baru
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#8D6E63] hover:bg-[#FAF6F0] hover:text-[#3E2723] transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Form Input */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Identitas Pelanggan */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#5D4037] mb-1.5">
                    Nama Pelanggan
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Dinda"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-[#FAF6F0] border border-[#D7CCC8] text-[#3E2723] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6F4E37]/40 focus:border-[#6F4E37]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5D4037] mb-1.5">
                    Nomor Meja
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={tableNumber}
                    onChange={(e) => setTableNumber(Number(e.target.value))}
                    className="w-full bg-[#FAF6F0] border border-[#D7CCC8] text-[#3E2723] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6F4E37]/40 focus:border-[#6F4E37]"
                  />
                </div>
              </div>

              {/* Daftar Item Keranjang */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-[#5D4037]">
                    Daftar Menu Dipesan
                  </label>
                  <button
                    type="button"
                    onClick={handleAddCartItem}
                    className="text-xs font-semibold text-[#6F4E37] hover:text-[#3E2723] cursor-pointer"
                  >
                    + Tambah Menu
                  </button>
                </div>

                <div className="space-y-3">
                  {cart.map((item, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 bg-[#FAF6F0]/70 p-3 rounded-2xl border border-[#EFEBE9]"
                    >
                      {/* Pilih Menu */}
                      <div className="sm:col-span-5">
                        <select
                          value={item.menuItemId}
                          onChange={(e) =>
                            handleUpdateCartItem(
                              index,
                              "menuItemId",
                              e.target.value,
                            )
                          }
                          className="w-full bg-white border border-[#D7CCC8] text-[#3E2723] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#6F4E37]"
                        >
                          <option value="">-- Pilih Menu --</option>
                          {allMenusData?.data.map((menu) => (
                            <option key={menu.id} value={menu.id}>
                              {menu.name} ({menu.price}K)
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Jumlah (Qty) */}
                      <div className="sm:col-span-2">
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            handleUpdateCartItem(
                              index,
                              "quantity",
                              Number(e.target.value),
                            )
                          }
                          className="w-full bg-white border border-[#D7CCC8] text-[#3E2723] rounded-xl px-3 py-2 text-xs text-center focus:outline-none focus:border-[#6F4E37]"
                        />
                      </div>

                      {/* Catatan (Notes) */}
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          placeholder="Catatan (opsional)"
                          value={item.notes}
                          onChange={(e) =>
                            handleUpdateCartItem(index, "notes", e.target.value)
                          }
                          className="w-full bg-white border border-[#D7CCC8] text-[#3E2723] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#6F4E37]"
                        />
                      </div>

                      {/* Hapus Baris */}
                      <div className="sm:col-span-1 flex items-center justify-end">
                        <button
                          type="button"
                          disabled={cart.length <= 1}
                          onClick={() => handleRemoveCartItem(index)}
                          className="w-8 h-8 rounded-xl flex items-center justify-center text-red-600 hover:bg-red-50 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
                          title="Hapus item"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer Aksi */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EFEBE9]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#D7CCC8] text-xs font-semibold text-[#5D4037] hover:bg-[#FAF6F0] transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-5 py-2.5 rounded-xl bg-[#6F4E37] text-[#FAF6F0] text-xs font-semibold shadow-sm hover:bg-[#5A3E2B] disabled:opacity-50 transition cursor-pointer"
                >
                  {isCreating ? "Menyimpan..." : "Simpan Pesanan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Orders;
