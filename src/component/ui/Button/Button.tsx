interface ButtonProps {
  onClick?: () => void;
  name: string;
  classname?: string;
  type?: "submit" | "button";
  disabled?: boolean;
}
const Button = ({ name, classname, onClick, disabled }: ButtonProps) => {
  return (
    <button className={classname} onClick={onClick} disabled={disabled}>
      {name}
    </button>
  );
};

export default Button;
