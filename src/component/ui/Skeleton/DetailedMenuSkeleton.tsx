const DetailedMenuSkeleton = () => {
  return (
    <div className="animate-pulse">
      {/* Skeleton Top Navigation & Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="h-9 w-28 bg-[#EFEBE9] rounded-xl border border-[#D7CCC8]/60" />
        <div className="h-4 w-36 bg-[#EFEBE9] rounded-full" />
      </div>

      {/* Skeleton Card Detail Utama */}
      <div className="bg-white rounded-3xl border border-[#EFEBE9] shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Kolom Kiri: Placeholder Foto Menu */}
        <div className="bg-[#EFEBE9] aspect-[4/3] md:aspect-auto md:min-h-[420px]" />

        {/* Kolom Kanan: Placeholder Informasi & Spesifikasi */}
        <div className="p-6 sm:p-8 flex flex-col justify-between">
          <div>
            {/* Badge Kategori & Rating */}
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="h-6 w-24 bg-[#EFEBE9] rounded-full" />
              <div className="h-6 w-16 bg-[#EFEBE9] rounded-full" />
            </div>

            {/* Judul Menu */}
            <div className="h-8 w-3/4 bg-[#EFEBE9] rounded-xl mt-2" />

            {/* Baris-baris Deskripsi */}
            <div className="space-y-2.5 mt-5">
              <div className="h-4 w-full bg-[#EFEBE9] rounded-full" />
              <div className="h-4 w-11/12 bg-[#EFEBE9] rounded-full" />
              <div className="h-4 w-2/3 bg-[#EFEBE9] rounded-full" />
            </div>
          </div>

          {/* Bagian Harga & Status di Bawah */}
          <div className="mt-8 pt-6 border-t border-[#EFEBE9] flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-3 w-12 bg-[#EFEBE9] rounded-full" />
              <div className="h-7 w-28 bg-[#EFEBE9] rounded-lg" />
            </div>
            <div className="h-7 w-20 bg-[#EFEBE9] rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailedMenuSkeleton;
