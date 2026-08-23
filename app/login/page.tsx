'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError('');

    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          username,
          password,
        }),
      });

      console.log('LOGIN RESPONSE:', data);

      localStorage.setItem('accessToken', data.accessToken);

      router.push('/dashboard');
    } catch (error) {
      console.error('LOGIN ERROR:', error);

      setError(
        error instanceof Error
          ? error.message
          : 'Login gagal',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-slate-950">
      {/* Background */}
      <div className="fixed inset-0">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />

        <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/5 blur-3xl" />
      </div>

      {/* Container */}
      <div className="relative flex min-h-screen items-center justify-center p-6">
        <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-2xl backdrop-blur-xl lg:grid-cols-2">
          {/* LEFT PANEL */}
          <section className="relative hidden min-h-[680px] flex-col justify-between overflow-hidden p-12 lg:flex xl:p-16">
            {/* Decorative circles */}
            <div className="absolute -right-24 top-20 h-72 w-72 rounded-full border border-blue-400/10" />

            <div className="absolute -right-12 top-32 h-48 w-48 rounded-full border border-blue-400/10" />

            {/* Logo */}
            <div className="relative flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 text-xl font-bold text-white shadow-lg shadow-blue-500/30">
                S
              </div>

              <div>
                <h1 className="text-xl font-bold tracking-tight text-white">
                  SinarPay
                </h1>

                <p className="text-xs text-slate-400">
                  Payment Gateway
                </p>
              </div>
            </div>

            {/* Hero */}
            <div className="relative max-w-xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" />
                Merchant Platform
              </div>

              <h2 className="text-5xl font-extrabold leading-tight tracking-tight text-white xl:text-6xl">
                Manage your
                <span className="block bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                  payments smarter.
                </span>
              </h2>

              <p className="mt-6 max-w-lg text-sm leading-7 text-slate-400">
                Monitor transactions, create payments, and
                manage your merchant operations from one
                secure payment platform.
              </p>
            </div>

            {/* Features */}
            <div className="relative grid grid-cols-3 gap-3">
              <Feature
                icon="✓"
                title="Secure"
                description="Protected access"
              />

              <Feature
                icon="↗"
                title="Real-time"
                description="Live monitoring"
              />

              <Feature
                icon="◈"
                title="Reliable"
                description="Merchant ready"
              />
            </div>
          </section>

          {/* RIGHT PANEL */}
          <section className="flex min-h-[680px] items-center bg-white p-8 sm:p-12 lg:p-16">
            <div className="mx-auto w-full max-w-md">
              {/* Mobile Logo */}
              <div className="mb-10 flex items-center gap-3 lg:hidden">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 font-bold text-white shadow-lg shadow-blue-500/20">
                  S
                </div>

                <div>
                  <h1 className="font-bold text-slate-900">
                    SinarPay
                  </h1>

                  <p className="text-xs text-slate-400">
                    Payment Gateway
                  </p>
                </div>
              </div>

              {/* Header */}
              <div className="mb-8">
                <span className="text-xs font-bold tracking-[0.2em] text-blue-600">
                  MERCHANT PORTAL
                </span>

                <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                  Welcome back
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Sign in to continue to your merchant
                  dashboard.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleLogin} className="space-y-5">
                {/* Username */}
                <div>
                  <label
                    htmlFor="username"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Username
                  </label>

                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                      @
                    </span>

                    <input
                      id="username"
                      type="text"
                      value={username}
                      onChange={(event) =>
                        setUsername(event.target.value)
                      }
                      placeholder="Enter your username"
                      autoComplete="username"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pl-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                      ●●●
                    </span>

                    <input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(event) =>
                        setPassword(event.target.value)
                      }
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pl-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                      !
                    </span>

                    <span>{error}</span>
                  </div>
                )}

                {/* Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="group flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign in to SinarPay
                      <span className="text-lg transition-transform group-hover:translate-x-1">
                        →
                      </span>
                    </>
                  )}
                </button>
              </form>

              {/* Footer */}
              <div className="mt-8 border-t border-slate-100 pt-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Secure connection
                  </span>

                  <span>SinarPay Merchant Portal</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function Feature({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur-sm">
      <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 text-xs font-bold text-blue-400">
        {icon}
      </div>

      <p className="text-xs font-semibold text-white">
        {title}
      </p>

      <p className="mt-1 text-[10px] text-slate-500">
        {description}
      </p>
    </div>
  );
}
