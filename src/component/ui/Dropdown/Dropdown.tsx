interface DropdownProps {
  children?: React.ReactNode;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  value: string;
  label?: string;
  id?: string;
  className?: string;
}

const Dropdown = ({
  children,
  onChange,
  value,
  label,
  id,
  className = "",
}: DropdownProps) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-semibold uppercase tracking-wider text-[#8D6E63] whitespace-nowrap"
        >
          {label}
        </label>
      )}
      <div className="relative w-full">
        <select
          name={id}
          id={id}
          value={value}
          onChange={onChange}
          className={`w-full appearance-none bg-[#FAF6F0] border border-[#D7CCC8] text-[#3E2723] rounded-xl pl-3.5 pr-9 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#6F4E37]/40 focus:border-[#6F4E37] hover:border-[#8D6E63] transition cursor-pointer ${className}`}
        >
          {children}
        </select>

        {/* Ikon panah dropdown kustom */}
        <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#6F4E37]">
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default Dropdown;
