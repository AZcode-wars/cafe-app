import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import type { MenuDetailResponse } from "../../../types/cafe";
const DetailedMenu = () => {
  const { id } = useParams();
  const getDetail = async () => {
    const response = await fetch(`https://wpu-cafe.vercel.app/api/menu/${id}`);

    if (!response.ok) {
      throw new Error(`HTTP Error! status: ${response.status}`);
    }
    return response.json();
  };
  const { data, isLoading, isError } = useQuery<MenuDetailResponse>({
    queryKey: ["menu", id],
    queryFn: getDetail,
    enabled: !!id,
  });
  console.log(data?.reviews);
  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#3E2723] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {isLoading ? (
          <div className="text-center py-20 text-[#6F4E37] font-medium">
            Memuat detail...
          </div>
        ) : isError ? (
          <div className="text-center py-12 bg-red-50 border border-red-200 text-red-700 rounded-2xl">
            Error Fetching Data
          </div>
        ) : (
          <div>
            {/* Top Navigation & Header */}
            <div className="flex items-center justify-between mb-8">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#6F4E37] hover:text-[#3E2723] bg-white/80 hover:bg-white px-4 py-2 rounded-xl border border-[#D7CCC8] shadow-sm transition"
              >
                <span>&larr;</span>
                <span>Kembali</span>
              </Link>

              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8D6E63]">
                Detailed Menu Page
              </span>
            </div>

            {/* Card Detail Utama (2 Kolom di Desktop, 1 Kolom di Mobile) */}
            <div className="bg-white rounded-3xl border border-[#EFEBE9] shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-2">
              {/* Kolom Kiri: Foto Menu */}
              <div className="relative bg-[#EFEBE9] aspect-[4/3] md:aspect-auto md:min-h-[420px]">
                <img
                  src={data?.menuItem.image_url}
                  alt={data?.menuItem.name}
                  className="w-full h-full object-cover"
                />
                {data?.menuItem.is_available === false && (
                  <span className="absolute top-4 left-4 bg-[#3E2723]/85 text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                    Habis
                  </span>
                )}
              </div>

              {/* Kolom Kanan: Informasi & Spesifikasi Menu */}
              <div className="p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  {/* Badge Kategori & Rating */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    {data?.menuItem.category && (
                      <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#6F4E37] bg-[#FAF6F0] border border-[#D7CCC8] px-3 py-1 rounded-full">
                        {data?.menuItem.category}
                      </span>
                    )}

                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#6F4E37] bg-[#FAF6F0] border border-[#EFEBE9] px-3 py-1 rounded-full">
                      <span>★</span>
                      <span>
                        {Math.round(data?.reviews.averageRating ?? 0)} / 5
                      </span>
                    </span>
                  </div>

                  {/* Judul & Deskripsi */}
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#3E2723] leading-tight">
                    {data?.menuItem.name}
                  </h1>

                  <p className="text-sm sm:text-base text-[#5D4037] leading-relaxed mt-4">
                    {data?.menuItem.description}
                  </p>
                </div>

                {/* Bagian Harga di Bawah */}
                <div className="mt-8 pt-6 border-t border-[#EFEBE9] flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#8D6E63] font-medium">
                      Harga
                    </p>
                    <p className="text-2xl font-bold text-[#6F4E37] mt-0.5">
                      {data?.menuItem.price}K IDR
                    </p>
                  </div>

                  <span
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                      data?.menuItem.is_available === false
                        ? "bg-red-50 text-red-700 border border-red-200"
                        : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    }`}
                  >
                    {data?.menuItem.is_available === false
                      ? "Stok Habis"
                      : "Tersedia"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DetailedMenu;
