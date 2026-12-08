// import { useState } from "react";
// import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../Button";
import Input from "../Input";
import styles from "./form.module.css";
import { useMutation } from "@tanstack/react-query";

interface FormProps {
  classname?: string;
  action?: string;
  nameHeading: string;
}

const Form = ({ action, nameHeading }: FormProps) => {
  const login = async (payload: { email: string; password: string }) => {
    const response = await fetch("https://wpu-cafe.vercel.app/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const result = await response.json();
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error(result.error);
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return result;
  };

  const { mutate, isPending, isError, error } = useMutation({
    mutationFn: login,
    onSuccess: async (result) => {
      localStorage.setItem("auth", result.token);
      // console.log(result);
    },
    onError: (error) => {
      console.error("Login Failed", error);
    },
  });

  const navigate = useNavigate();
  const handleLogin = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    // const data = new FormData(event.currentTarget);
    const payload = {
      email: form.email.value,
      password: form.password.value,
    };
    mutate(payload);
    navigate("/", { replace: true });
  };
  return (
    <form className={styles.form} action={action} onSubmit={handleLogin}>
      <h1>{nameHeading}</h1>
      <div className={styles.inputarea}>
        <Input
          name="email"
          type={"email"}
          placeholder={"Username"}
          labelInput={"Username"}
        />
      </div>
      <div className={styles.inputarea}>
        <Input
          name="password"
          type={"password"}
          placeholder={"Password"}
          labelInput={"Password"}
        />
      </div>
      {isError ? <p>{error.message}</p> : ""}
      <Button name={isPending ? "Loading..." : "Login"} type={"submit"} />
    </form>
  );
};
export default Form;
