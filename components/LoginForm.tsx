"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const allowedDomain = process.env.NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN ?? "";

  const domainHint = useMemo(() => {
    return allowedDomain ? `@${allowedDomain}` : "학교 이메일";
  }, [allowedDomain]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setMessage("이메일을 입력해 주세요.");
      return;
    }

    if (allowedDomain && !normalizedEmail.endsWith(`@${allowedDomain}`)) {
      setMessage(`${domainHint} 주소로만 로그인할 수 있습니다.`);
      return;
    }

    setIsSending(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: normalizedEmail,
      options: {
        emailRedirectTo: window.location.origin
      }
    });

    setIsSending(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("로그인 링크를 보냈습니다. 이메일을 확인해 주세요.");
  }

  return (
    <main className="login-page">
      <section className="login-panel" aria-labelledby="login-title">
        <Link className="text-link" href="/">
          과제 둘러보기
        </Link>
        <div>
          <p className="eyebrow">Student Access</p>
          <h1 id="login-title">학생 로그인</h1>
          <p className="lede">
            과제 업로드와 수정은 학교 도메인 이메일로 인증한 학생만 사용할 수
            있습니다.
          </p>
        </div>
        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="email">학교 이메일</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder={`student${domainHint}`}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button className="primary-button" type="submit" disabled={isSending}>
            {isSending ? "전송 중" : "로그인 링크 받기"}
          </button>
        </form>
        {message ? <p className="form-message">{message}</p> : null}
      </section>
    </main>
  );
}
