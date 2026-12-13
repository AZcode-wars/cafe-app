// import { useState } from "react";
// import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../Button";
import Input from "../Input";
// import styles from "./form.module.css";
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
    onSuccess: (result) => {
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
    const payload = {
      email: form.email.value,
      password: form.password.value,
    };
    mutate(payload);
    navigate("/", { replace: true });
  };
  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#3E2723] flex items-center justify-center px-4 py-12">
      <form
        action={action}
        onSubmit={handleLogin}
        className="w-full max-w-md bg-white rounded-3xl border border-[#EFEBE9] shadow-sm p-8 sm:p-10 space-y-6"
      >
        {/* Header Form */}
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8D6E63]">
            WPU Café
          </span>
          <h1 className="text-3xl font-bold text-[#3E2723] mt-1 tracking-tight">
            {nameHeading}
          </h1>
          <div className="w-12 h-1 bg-[#6F4E37] mx-auto mt-3 rounded-full" />
        </div>

        {/* Input Fields */}
        <div className="space-y-4">
          <div>
            <Input
              name="email"
              type="email"
              placeholder="Masukkan email..."
              labelInput="Email"
              classname="w-full bg-[#FAF6F0] border border-[#D7CCC8] text-[#3E2723] placeholder-[#8D6E63] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6F4E37]/40 focus:border-[#6F4E37] transition"
            />
          </div>

          <div>
            <Input
              name="password"
              type="password"
              placeholder="Masukkan password..."
              labelInput="Password"
              classname="w-full bg-[#FAF6F0] border border-[#D7CCC8] text-[#3E2723] placeholder-[#8D6E63] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6F4E37]/40 focus:border-[#6F4E37] transition"
            />
          </div>
        </div>

        {/* Pesan Error */}
        {isError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
            {error.message}
          </div>
        )}

        {/* Tombol Submit */}
        <div className="pt-2">
          <Button
            name={isPending ? "Loading..." : "Login"}
            type="submit"
            disabled={isPending}
            classname="w-full py-3 rounded-xl bg-[#6F4E37] text-[#FAF6F0] font-semibold text-sm shadow-sm hover:bg-[#5A3E2B] active:scale-[0.99] transition-all cursor-pointer disabled:bg-[#D7CCC8] disabled:text-[#8D6E63] disabled:opacity-60 disabled:cursor-not-allowed"
          />
        </div>
      </form>
    </div>
  );
};
export default Form;
