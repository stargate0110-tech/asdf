"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const formData = new FormData(event.currentTarget);
    const result = await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirect: false
    });

    setMessage(result?.error ? "로그인 정보를 확인해 주세요." : "로그인되었습니다.");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f5f7f3] px-4">
      <form
        onSubmit={handleSubmit}
        className="grid w-full max-w-md gap-4 rounded-lg border border-[#dfe6dc] bg-white p-6"
      >
        <div>
          <p className="text-sm font-black uppercase text-[#226f54]">AquaGrow</p>
          <h1 className="mt-1 text-3xl font-black">로그인</h1>
        </div>
        <label className="grid gap-2 text-sm font-bold">
          이메일
          <input className="rounded-lg border border-[#ccd8cf] px-3 py-3" name="email" type="email" required />
        </label>
        <label className="grid gap-2 text-sm font-bold">
          비밀번호
          <input className="rounded-lg border border-[#ccd8cf] px-3 py-3" name="password" type="password" required />
        </label>
        <button className="min-h-11 rounded-lg bg-[#226f54] px-4 font-black text-white" type="submit">
          로그인
        </button>
        {message ? <p className="text-sm font-bold text-[#226f54]">{message}</p> : null}
      </form>
    </main>
  );
}
