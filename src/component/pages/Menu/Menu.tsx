import { useQuery } from "@tanstack/react-query";
// Menggunakan 'import type' karena verbatimModuleSyntax aktif di tsconfig (hanya impor tipe, bukan nilai runtime)
import type { MenuItem } from "../../../types/cafe";
import { useState } from "react";
import Input from "../../ui/Input";
import useDebounce from "../../../hooks";
import Dropdown from "../../ui/Dropdown";
import Button from "../../ui/Button";
import { Link } from "react-router-dom";
import MenuSkeleton from "../../ui/Skeleton/MenuSkeleton";

const Menu = () => {
  // 1. STATE MANAGEMENT
  // State untuk menangkap ketikan user di kotak pencarian secara langsung (real-time)
  const [getSearch, setGetSearch] = useState<string>("");
  // State untuk menyimpan kategori yang dipilih user dari dropdown (string kosong = semua kategori)
  const [category, setCategory] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [sortOption, setSortOption] = useState<string>("");
  // Menunda perubahan nilai search selama 500ms setelah user berhenti mengetik
  // Tujuannya mencegah request API ditembak berulang kali setiap ketikan huruf (hemat bandwidth & beban server)
  const debouncedSearch = useDebounce(getSearch, 500);

  // 2. DATA FETCHING UTAMA (DAFTAR MENU TERFILTER)
  const getMenus = async () => {
    // URLSearchParams menyusun query string secara aman (otomatis encoding karakter spasi/simbol)
    const params = new URLSearchParams();

    params.append("page", page.toString());
    // Hanya tambahkan parameter jika nilainya ada (truthy), supaya tidak mengirim ?search= atau ?category= kosong
    if (debouncedSearch) {
      params.append("search", debouncedSearch);
    }
    if (category) {
      params.append("category", category);
    }

    if (sortOption) {
      const [sortBy, sortOrder] = sortOption.split("-");
      if (sortBy) {
        params.append("sortBy", sortBy);
      }
      if (sortOrder) {
        params.append("sortOrder", sortOrder);
      }
    }
    const queryParams = params.toString();

    // Sisipkan tanda tanya '?' hanya jika queryParams tidak kosong
    const response = await fetch(
      `https://wpu-cafe.vercel.app/api/menu${queryParams ? `?${queryParams}` : ""}`,
      {
        method: "GET",
      },
    );

    const result = await response.json();

    // fetch() tidak otomatis melempar error untuk status 4xx/5xx, jadi wajib cek response.ok secara manual
    // agar TanStack Query bisa menangkapnya sebagai state 'isError'
    if (!response.ok) {
      throw new Error(`HTTP Error! status: ${response.status}`);
    }

    return result;
  };

  // TanStack Query akan otomatis menjalankan ulang getMenus setiap kali isi queryKey berubah
  // Menggunakan 'debouncedSearch' (bukan 'getSearch') agar fetch hanya terpicu setelah jeda 500ms selesai
  const { data, isLoading, isError } = useQuery<MenuItem>({
    queryKey: ["menus", debouncedSearch, category, page, sortOption],
    queryFn: getMenus,
  });

  // 3. DATA FETCHING TERPISAH UNTUK OPSI KATEGORI DINAMIS
  // Query ini sengaja dipisah dari filter utama dan memakai pageSize=50 (maksimal API)
  // Tujuannya agar daftar pilihan kategori di dropdown tetap lengkap dan tidak ikut terpotong saat user memfilter
  const getAllMenus = async () => {
    const response = await fetch(
      "https://wpu-cafe.vercel.app/api/menu?pageSize=50",
      { method: "GET" },
    );
    const result = await response.json();

    if (!response.ok) {
      throw new Error(`HTTP Error! status: ${response.status}`);
    }

    return result;
  };

  // Alias 'data: allMenusData' dipakai agar nama variabel tidak bentrok dengan 'data' dari query utama
  const { data: allMenusData } = useQuery<MenuItem>({
    queryKey: ["menus", "all"],
    queryFn: getAllMenus,
  });

  // 4. EKSTRAKSI KATEGORI UNIK
  // Mengambil properti 'category' dari setiap item menu
  // Catatan: fallback '?? []' ditaruh di luar .map() agar jika allMenusData masih undefined (loading),
  // hasil allMenu tetap berupa array kosong [] (bukan undefined yang bisa membuat new Set error)
  const allMenu =
    allMenusData?.data.map((item) => {
      return item.category;
    }) ?? [];

  // Set otomatis menghapus nilai duplikat, lalu spread operator [...] mengubahnya kembali menjadi Array
  const categorizeAllMenu = [...new Set(allMenu)];

  // 5. RENDER UI (JSX)
  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#3E2723] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="relative flex flex-col items-center text-center mb-10">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8D6E63]">
            Freshly Brewed &amp; Baked
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#3E2723] mt-2 tracking-tight">
            Menu Page
          </h1>
          <div className="w-20 h-1 bg-[#6F4E37] mx-auto mt-4 rounded-full" />

          {/* Tombol Aksi ke /orders */}
          <div className="mt-6 sm:mt-0 sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2">
            <Link to="/orders">
              <Button
                type="button"
                name="Orders &rarr;"
                classname="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#6F4E37] text-[#FAF6F0] text-sm font-semibold shadow-sm hover:bg-[#5A3E2B] active:scale-95 transition-all cursor-pointer"
              />
            </Link>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-[#D7CCC8] shadow-sm mb-8">
          {/* Controlled Input: value & onChange tetap memakai 'getSearch' agar ketikan muncul instan di layar */}
          <div className="flex-1">
            <Input
              name={"search"}
              type={"text"}
              placeholder={"Cari menu favoritmu..."}
              classname="w-full bg-[#FAF6F0] border border-[#D7CCC8] text-[#3E2723] placeholder-[#8D6E63] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6F4E37]/40 focus:border-[#6F4E37] transition"
              onChange={(e) => {
                setGetSearch(e.target.value);
                setPage(1);
              }}
              value={getSearch}
            />
          </div>

          {/* Controlled Dropdown: opsi <option> di-render dinamis dari array kategori unik */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="sm:w-56">
              <Dropdown
                id="category-filter"
                label="Kategori:"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">Semua Kategori</option>
                {categorizeAllMenu.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Dropdown>
            </div>

            <div className="sm:w-56">
              <Dropdown
                id="sort-filter"
                label="Urutkan:"
                value={sortOption}
                onChange={(e) => {
                  setSortOption(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">Urutan Default</option>
                <option value="name-asc">A - Z</option>
                <option value="name-desc">Z - A</option>
                <option value="price-asc">Harga Termurah</option>
                <option value="price-desc">Harga Termahal</option>
              </Dropdown>
            </div>
          </div>
        </div>
        {/* Conditional rendering saat data sedang diambil */}
        {isLoading ? (
          <MenuSkeleton />
        ) : isError ? (
          <div className="text-center py-12 bg-red-50 border border-red-200 text-red-700 rounded-2xl">
            Error Fetching Data
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {data?.data.map((item) => (
              <Link key={item.id} to={`/menu/${item.id}`}>
                <div
                  // Styling dinamis: jika menu habis (is_available === false), kartu diredupkan dan tidak bisa diklik
                  className={`group bg-white rounded-2xl border border-[#EFEBE9] shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col cursor-pointer ${
                    item?.is_available === false
                      ? "opacity-50 grayscale pointer-events-none"
                      : ""
                  }`}
                >
                  <div className="relative overflow-hidden bg-[#EFEBE9] aspect-4/3">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {item?.is_available === false && (
                      <span className="absolute top-3 right-3 bg-[#3E2723]/80 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                        Habis
                      </span>
                    )}
                  </div>

                  <div className="p-4 flex flex-col flex-1 justify-between">
                    <div>
                      {item.category && (
                        <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#6F4E37] bg-[#FAF6F0] border border-[#EFEBE9] px-2.5 py-0.5 rounded-full mb-2">
                          {item.category}
                        </span>
                      )}
                      <h2 className="text-base font-semibold text-[#3E2723] leading-snug">
                        {item.name}
                      </h2>
                    </div>
                    <p className="text-sm font-bold text-[#6F4E37] mt-3">
                      {item.price}K IDR
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Jika tidak error, tampilkan daftar kartu menu; jika gagal, tampilkan pesan error */}
        {}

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
    </div>
  );
};

export default Menu;
