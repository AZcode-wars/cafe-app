interface InputProps {
  name: string;
  classname?: string;
  type: string;
  placeholder?: string;
  labelInput?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const Input = ({
  name,
  classname,
  type,
  placeholder,
  labelInput,
  onChange,
  value,
}: InputProps) => {
  return (
    <>
      <p>{labelInput}</p>
      <input
        name={name}
        type={type}
        className={classname}
        placeholder={placeholder}
        onChange={onChange}
        value={value}
      />
    </>
  );
};

export default Input;
