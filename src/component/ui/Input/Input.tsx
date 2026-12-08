interface InputProps {
  name: string;
  classname?: string;
  type: string;
  placeholder?: string;
  labelInput: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const Input = ({
  name,
  classname,
  type,
  placeholder,
  labelInput,
  onChange,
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
      />
    </>
  );
};

export default Input;
