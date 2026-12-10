import { useQuery } from "@tanstack/react-query";
// Menggunakan 'import type' karena verbatimModuleSyntax aktif di tsconfig (hanya impor tipe, bukan nilai runtime)
import type { MenuItem } from "../../../types/cafe";
import { useState } from "react";
import Input from "../../ui/Input";
import useDebounce from "../../../hooks";
import Dropdown from "../../ui/Dropdown";

const Menu = () => {
  // 1. STATE MANAGEMENT
  // State untuk menangkap ketikan user di kotak pencarian secara langsung (real-time)
  const [getSearch, setGetSearch] = useState<string>("");
  // State untuk menyimpan kategori yang dipilih user dari dropdown (string kosong = semua kategori)
  const [category, setCategory] = useState<string>("");

  // Menunda perubahan nilai search selama 500ms setelah user berhenti mengetik
  // Tujuannya mencegah request API ditembak berulang kali setiap ketikan huruf (hemat bandwidth & beban server)
  const debouncedSearch = useDebounce(getSearch, 500);

  // 2. DATA FETCHING UTAMA (DAFTAR MENU TERFILTER)
  const getMenus = async () => {
    // URLSearchParams menyusun query string secara aman (otomatis encoding karakter spasi/simbol)
    const params = new URLSearchParams();

    // Hanya tambahkan parameter jika nilainya ada (truthy), supaya tidak mengirim ?search= atau ?category= kosong
    if (debouncedSearch) {
      params.append("search", debouncedSearch);
    }
    if (category) {
      params.append("category", category);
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
    queryKey: ["menus", debouncedSearch, category],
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
    <>
      <h1 className="text-5xl text-center mt-10 mb-10">Menu Page</h1>

      {/* Controlled Input: value & onChange tetap memakai 'getSearch' agar ketikan muncul instan di layar */}
      <Input
        name={"search"}
        type={"text"}
        placeholder={"Cari..."}
        classname="border-2 rounded-lg p-1"
        onChange={(e) => setGetSearch(e.target.value)}
        value={getSearch}
      />

      {/* Controlled Dropdown: opsi <option> di-render dinamis dari array kategori unik */}
      <Dropdown value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="">Semua Kategori</option>
        {categorizeAllMenu.map((item) => (
          // 'key' wajib unik; karena sudah disaring lewat Set, string 'item' dijamin unik
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </Dropdown>

      <div className={`grid grid-cols-4 gap-4 justify-items-center`}>
        {/* Conditional rendering saat data sedang diambil */}
        {isLoading ? "Loading..." : ""}

        {/* Jika tidak error, tampilkan daftar kartu menu; jika gagal, tampilkan pesan error */}
        {isError === false ? (
          data?.data.map((item) => (
            <div
              key={item.id}
              // Styling dinamis: jika menu habis (is_available === false), kartu diredupkan dan tidak bisa diklik
              className={`bg-green-700 p-7 rounded-lg ${item?.is_available === false ? "opacity-50 grayscale pointer-events-none" : ""}`}
            >
              <img
                width={"200px"}
                src={item.image_url}
                alt={item.name}
                className="w-50 h-60 aspect-3/4 object-cover rounded-lg"
              />
              <p>{item.name}</p>
              <p>{item.price}K IDR</p>
            </div>
          ))
        ) : (
          <p>Error Fetching Data</p>
        )}
      </div>
    </>
  );
};

export default Menu;
