interface DropdownProps {
  children?: React.ReactNode;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  value: string;
}
const Dropdown = ({ children, onChange, value }: DropdownProps) => {
  return (
    <div>
      <label htmlFor="filter">Kategori:</label>
      <select name="filter" id="filter" onChange={onChange} value={value}>
        {children}
      </select>
    </div>
  );
};

export default Dropdown;
