"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";

const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

export default function SignupPage() {
  const router = useRouter();
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const [idCheckState, setIdCheckState] = useState<{
    checked: boolean;
    available: boolean;
    message: string;
  } | null>(null);
  const [checkingId, setCheckingId] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleCheckId = async () => {
    const trimmed = loginId.trim();
    if (!trimmed) {
      setIdCheckState({
        checked: false,
        available: false,
        message: "아이디를 먼저 입력해 주세요.",
      });
      return;
    }

    setCheckingId(true);
    try {
      const res = await authApi.checkId(trimmed);
      setIdCheckState({
        checked: true,
        available: res.available,
        message: res.message,
      });
    } catch (err) {
      setIdCheckState({
        checked: false,
        available: false,
        message:
          err instanceof Error ? err.message : "중복확인에 실패했습니다.",
      });
    } finally {
      setCheckingId(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedId = loginId.trim();
    const trimmedName = name.trim();

    if (!trimmedId || !password || !trimmedName) {
      setError("아이디, 비밀번호, 이름은 필수입니다.");
      return;
    }

    if (!PASSWORD_REGEX.test(password)) {
      setError(
        "비밀번호는 8자 이상이며 영문과 숫자를 각각 1자 이상 포함해야 합니다.",
      );
      return;
    }

    if (password !== passwordConfirm) {
      setError("비밀번호 확인이 일치하지 않습니다.");
      return;
    }

    if (!idCheckState?.checked || !idCheckState.available) {
      setError("아이디 중복확인을 완료해 주세요.");
      return;
    }

    setSubmitting(true);
    try {
      await authApi.signup({
        loginId: trimmedId,
        password,
        name: trimmedName,
        phone: phone.trim() || undefined,
      });
      router.replace("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "회원가입에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold">회원가입</h1>
        <p className="mt-1 text-sm text-neutral-500">
          새 계정을 만들고 할 일 목록을 시작해 보세요.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="loginId" className="block text-sm font-medium">
              아이디 *
            </label>
            <div className="flex gap-2">
              <input
                id="loginId"
                type="text"
                autoComplete="username"
                value={loginId}
                onChange={(e) => {
                  setLoginId(e.target.value);
                  setIdCheckState(null);
                }}
                className="flex-1 rounded border px-3 py-2 text-sm outline-none focus:border-neutral-900"
                placeholder="아이디 입력"
              />
              <button
                type="button"
                onClick={handleCheckId}
                disabled={checkingId}
                className="shrink-0 rounded border px-3 py-2 text-sm hover:bg-neutral-100 disabled:opacity-50"
              >
                {checkingId ? "확인 중..." : "중복확인"}
              </button>
            </div>
            {idCheckState && (
              <p
                className={`text-xs ${
                  idCheckState.available ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {idCheckState.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="name" className="block text-sm font-medium">
              이름 *
            </label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-neutral-900"
              placeholder="이름 입력"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="phone" className="block text-sm font-medium">
              연락처 (선택)
            </label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-neutral-900"
              placeholder="010-0000-0000"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-sm font-medium">
              비밀번호 *
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-neutral-900"
              placeholder="8자 이상, 영문 + 숫자 포함"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="passwordConfirm"
              className="block text-sm font-medium"
            >
              비밀번호 확인 *
            </label>
            <input
              id="passwordConfirm"
              type="password"
              autoComplete="new-password"
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm outline-none focus:border-neutral-900"
              placeholder="비밀번호 재입력"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded bg-neutral-900 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
          >
            {submitting ? "가입 처리 중..." : "회원가입"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-neutral-500">
          이미 계정이 있으신가요?{" "}
          <Link
            href="/login"
            className="font-medium text-neutral-900 underline"
          >
            로그인
          </Link>
        </p>
      </div>
    </main>
  );
}
