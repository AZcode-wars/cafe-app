const MenuSkeleton = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-pulse">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="bg-white rounded-2xl border border-[#EFEBE9] shadow-sm overflow-hidden flex flex-col"
        >
          {/* Placeholder Foto Menu (rasio identik aspect-4/3) */}
          <div className="bg-[#EFEBE9] aspect-4/3 w-full" />

          {/* Placeholder Konten Kartu */}
          <div className="p-4 flex flex-col flex-1 justify-between">
            <div>
              {/* Badge Kategori */}
              <div className="h-5 w-20 bg-[#EFEBE9] rounded-full mb-2.5" />
              {/* Judul Menu */}
              <div className="h-5 w-3/4 bg-[#EFEBE9] rounded-lg" />
            </div>

            {/* Harga */}
            <div className="h-4 w-24 bg-[#EFEBE9] rounded-lg mt-4" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default MenuSkeleton;
