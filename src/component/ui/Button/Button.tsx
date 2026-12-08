interface ButtonProps {
  // onClick: () => void;
  name: string;
  classname?: string;
  type?: "submit" | "button";
}
const Button = ({ name, classname }: ButtonProps) => {
  return <button className={classname}>{name}</button>;
};

export default Button;
