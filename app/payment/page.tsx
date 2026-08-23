'use client';

import {
  FormEvent,
  useEffect,
  useState,
} from 'react';

import {
  useRouter,
  useSearchParams,
} from 'next/navigation';

import { api } from '@/lib/api';

type PaymentResponse = {
  id?: string;
  referenceNo?: string;
  amount?: number;
  currency?: string;
  status?: string;
};

export default function PaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [authorized, setAuthorized] = useState(false);
  const [username, setUsername] = useState('');
  const [referenceNo, setReferenceNo] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] =
    useState<PaymentResponse | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');

    if (!token) {
      router.replace('/login');
      return;
    }

    const merchantUsername =
      searchParams.get('username');

    if (!merchantUsername) {
      setError(
        'Merchant username tidak ditemukan.',
      );
      return;
    }

    setUsername(merchantUsername);
    setAuthorized(true);
  }, [router, searchParams]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setLoading(true);
    setError('');
    setResult(null);

    if (!username) {
      setError(
        'Merchant username tidak ditemukan.',
      );
      setLoading(false);
      return;
    }

    const idempotencyKey =
      crypto.randomUUID();

    try {
      const data = await api('/payments', {
        method: 'POST',

        headers: {
          'x-merchant-id': username,
          'idempotency-key': idempotencyKey,
        },

        body: JSON.stringify({
          referenceNo,
          amount: Number(amount),
          currency: 'IDR',
        }),
      });

      setResult(data);

      setReferenceNo('');
      setAmount('');
    } catch (error) {
      console.error(
        'PAYMENT ERROR:',
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : 'Payment creation failed',
      );
    } finally {
      setLoading(false);
    }
  }

  if (!authorized) {
    return null;
  }

  return (
    <main className="dashboard">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="logo">
            S
          </div>

          <div>
            <div className="brand-name">
              SinarPay
            </div>

            <div className="brand-subtitle">
              Payment Gateway
            </div>
          </div>
        </div>

        <nav className="navigation">
          <div className="nav-label">
            MAIN MENU
          </div>

          <button
            className="nav-item"
            type="button"
            onClick={() =>
              router.push('/dashboard')
            }
          >
            <span>▦</span>
            Dashboard
          </button>

          <button
            className="nav-item"
            type="button"
            onClick={() =>
              router.push('/transactions')
            }
          >
            <span>↔</span>
            Transactions
          </button>

          <button
            className="nav-item active"
            type="button"
          >
            <span>＋</span>
            Create Payment
          </button>

          <div className="nav-label second">
            ACCOUNT
          </div>

          <button
            className="nav-item"
            type="button"
            onClick={() => {
              localStorage.removeItem(
                'accessToken',
              );

              router.replace('/login');
            }}
          >
            <span>↪</span>
            Logout
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="secure-icon">
            ✓
          </div>

          <div>
            <strong>
              Secure Platform
            </strong>

            <span>
              Your payments are protected
            </span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="content">
        {/* TOPBAR */}
        <header className="topbar">
          <div>
            <div className="page-label">
              MERCHANT PORTAL
            </div>

            <h1>
              Create Payment
            </h1>
          </div>

          <div className="profile">
            <div className="avatar">
              M
            </div>

            <div>
              <strong>
                Merchant
              </strong>

              <span>
                {username}
              </span>
            </div>
          </div>
        </header>

        {/* INTRO */}
        <section className="page-intro">
          <div className="intro-content">
            <div className="intro-label">
              PAYMENT MANAGEMENT
            </div>

            <h2>
              Create New Payment
            </h2>

            <p>
              Create a payment transaction
              for your merchant account.
            </p>
          </div>

          <div className="merchant-badge">
            <span>
              MERCHANT
            </span>

            <strong>
              {username}
            </strong>
          </div>
        </section>

        {/* PAYMENT */}
        <div className="payment-layout">
          {/* FORM */}
          <section className="payment-card">
            <div className="card-header">
              <div>
                <div className="card-label">
                  PAYMENT REQUEST
                </div>

                <h3>
                  Payment Details
                </h3>

                <p>
                  Enter the transaction
                  information below.
                </p>
              </div>

              <div className="payment-icon">
                ＋
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
            >
              <div className="form-group">
                <label>
                  Reference Number
                </label>

                <span className="field-help">
                  Unique transaction
                  reference
                </span>

                <input
                  type="text"
                  value={referenceNo}
                  onChange={(event) =>
                    setReferenceNo(
                      event.target.value,
                    )
                  }
                  placeholder="INV-001"
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  Amount
                </label>

                <span className="field-help">
                  Payment amount in
                  Indonesian Rupiah
                </span>

                <div className="amount-input">
                  <span>
                    Rp
                  </span>

                  <input
                    type="number"
                    min="1"
                    value={amount}
                    onChange={(event) =>
                      setAmount(
                        event.target.value,
                      )
                    }
                    placeholder="100000"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>
                  Currency
                </label>

                <span className="field-help">
                  Supported settlement
                  currency
                </span>

                <div className="currency-field">
                  <div className="currency-icon">
                    ID
                  </div>

                  <div>
                    <strong>
                      IDR
                    </strong>

                    <span>
                      Indonesian Rupiah
                    </span>
                  </div>
                </div>
              </div>

              {error && (
                <div className="error-state">
                  <span>!</span>

                  <div>
                    <strong>
                      Payment creation failed
                    </strong>

                    <p>
                      {error}
                    </p>
                  </div>
                </div>
              )}

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() =>
                    router.push('/dashboard')
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="button-spinner" />
                      Creating Payment...
                    </>
                  ) : (
                    <>
                      <span>＋</span>
                      Create Payment
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* FLOW */}
          <section className="info-card">
            <div className="card-label">
              PAYMENT FLOW
            </div>

            <h3>
              How it works
            </h3>

            <div className="flow-item">
              <div className="flow-number">
                01
              </div>

              <div>
                <strong>
                  Create Payment
                </strong>

                <span>
                  Submit a payment request
                  with a unique reference.
                </span>
              </div>
            </div>

            <div className="flow-line" />

            <div className="flow-item">
              <div className="flow-number">
                02
              </div>

              <div>
                <strong>
                  Payment Issued
                </strong>

                <span>
                  The transaction is created
                  with ISSUED status.
                </span>
              </div>
            </div>

            <div className="flow-line" />

            <div className="flow-item">
              <div className="flow-number">
                03
              </div>

              <div>
                <strong>
                  Monitor Transaction
                </strong>

                <span>
                  Track the payment from the
                  Transactions page.
                </span>
              </div>
            </div>

            <div className="secure-note">
              <div>
                ✓
              </div>

              <span>
                Every payment request uses
                an idempotency key to prevent
                duplicate transactions.
              </span>
            </div>
          </section>
        </div>

        {/* RESULT */}
        {result && (
          <section className="result-card">
            <div className="result-header">
              <div>
                <div className="card-label">
                  PAYMENT RESPONSE
                </div>

                <h3>
                  Payment Created
                </h3>

                <p>
                  The payment transaction has
                  been successfully created.
                </p>
              </div>

              <span className="result-status">
                <span />

                {result.status ||
                  'ISSUED'}
              </span>
            </div>

            <div className="result-grid">
              <div className="result-item">
                <span>
                  PAYMENT ID
                </span>

                <strong>
                  {result.id || '-'}
                </strong>
              </div>

              <div className="result-item">
                <span>
                  REFERENCE
                </span>

                <strong>
                  {result.referenceNo ||
                    referenceNo}
                </strong>
              </div>

              <div className="result-item">
                <span>
                  AMOUNT
                </span>

                <strong>
                  Rp{' '}
                  {Number(
                    result.amount ||
                      amount ||
                      0,
                  ).toLocaleString(
                    'id-ID',
                  )}
                </strong>
              </div>

              <div className="result-item">
                <span>
                  CURRENCY
                </span>

                <strong>
                  {result.currency ||
                    'IDR'}
                </strong>
              </div>
            </div>

            <div className="result-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() =>
                  router.push(
                    '/dashboard',
                  )
                }
              >
                ← Dashboard
              </button>

              <button
                type="button"
                className="primary-button"
                onClick={() =>
                  router.push(
                    '/transactions',
                  )
                }
              >
                View Transactions →
              </button>
            </div>
          </section>
        )}

        {/* FOOTER */}
        <footer className="footer">
          <span>
            © 2026 SinarPay Merchant Portal
          </span>

          <span>
            Secure Payment Infrastructure
          </span>
        </footer>
      </section>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .dashboard {
          min-height: 100vh;
          display: flex;
          background: #f6f8fc;
          color: #0f172a;

          font-family:
            var(--font-poppins),
            'Poppins',
            -apple-system,
            BlinkMacSystemFont,
            'Segoe UI',
            sans-serif;

          font-weight: 400;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        /* =========================
           SIDEBAR
        ========================= */

        .sidebar {
          position: fixed;
          inset: 0 auto 0 0;
          width: 250px;
          display: flex;
          flex-direction: column;
          padding: 27px 17px;
          background:
            linear-gradient(
              180deg,
              #07111f 0%,
              #0b1b30 100%
            );
          color: white;
          z-index: 10;
        }

        .sidebar-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 5px 11px 38px;
        }

        .logo {
          width: 43px;
          height: 43px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 11px;
          background:
            linear-gradient(
              135deg,
              #2563eb,
              #38bdf8
            );
          color: white;
          font-size: 21px;
          font-weight: 800;
        }

        .brand-name {
          color: white;
          font-size: 21px;
          font-weight: 800;
          letter-spacing: -0.5px;
        }

        .brand-subtitle {
          margin-top: 3px;
          color: rgba(
            255,
            255,
            255,
            0.45
          );
          font-size: 11px;
          font-weight: 400;
        }

        .navigation {
          flex: 1;
        }

        .nav-label {
          padding: 0 13px;
          margin: 4px 0 10px;
          color: rgba(
            255,
            255,
            255,
            0.32
          );
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.2px;
        }

        .nav-label.second {
          margin-top: 30px;
        }

        .nav-item {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 12px 13px;
          margin-bottom: 5px;
          border: 0;
          border-radius: 9px;
          background: transparent;
          color: rgba(
            255,
            255,
            255,
            0.58
          );
          text-align: left;
          font-family: inherit;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition:
            background 0.2s ease,
            color 0.2s ease;
        }

        .nav-item span {
          width: 19px;
          text-align: center;
          font-size: 17px;
        }

        .nav-item:hover {
          background: rgba(
            255,
            255,
            255,
            0.06
          );
          color: white;
        }

        .nav-item.active {
          background:
            linear-gradient(
              90deg,
              rgba(
                37,
                99,
                235,
                0.26
              ),
              rgba(
                14,
                165,
                233,
                0.1
              )
            );
          color: white;
          font-weight: 600;
          box-shadow:
            inset 2px 0 0 #38bdf8;
        }

        .sidebar-footer {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 17px 11px 6px;
          border-top: 1px solid
            rgba(
              255,
              255,
              255,
              0.07
            );
        }

        .secure-icon {
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 8px;
          background: rgba(
            34,
            197,
            94,
            0.1
          );
          color: #4ade80;
          font-size: 13px;
        }

        .sidebar-footer strong {
          display: block;
          color: rgba(
            255,
            255,
            255,
            0.8
          );
          font-size: 11px;
          font-weight: 600;
        }

        .sidebar-footer span {
          display: block;
          margin-top: 3px;
          color: rgba(
            255,
            255,
            255,
            0.38
          );
          font-size: 10px;
          font-weight: 400;
        }

        /* =========================
           CONTENT
        ========================= */

        .content {
          width: calc(100% - 250px);
          margin-left: 250px;
          padding: 34px 44px;
        }

        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 28px;
        }

        .page-label,
        .card-label,
        .intro-label {
          color: #94a3b8;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.2px;
        }

        .topbar h1 {
          margin: 6px 0 0;
          color: #0f172a;
          font-size: 31px;
          font-weight: 700;
          letter-spacing: -0.7px;
        }

        .profile {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .avatar {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          background:
            linear-gradient(
              135deg,
              #2563eb,
              #38bdf8
            );
          color: white;
          font-size: 14px;
          font-weight: 700;
        }

        .profile strong {
          display: block;
          color: #1e293b;
          font-size: 13px;
          font-weight: 600;
        }

        .profile span {
          display: block;
          margin-top: 3px;
          color: #94a3b8;
          font-size: 11px;
          font-weight: 400;
        }

        /* =========================
           INTRO
        ========================= */

        .page-intro {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          overflow: hidden;
          padding: 28px 31px;
          border: 1px solid #dbeafe;
          border-radius: 16px;
          background:
            linear-gradient(
              110deg,
              #eff6ff 0%,
              #f8fbff 70%,
              #ffffff 100%
            );
        }

        .page-intro::after {
          content: "";
          position: absolute;
          width: 190px;
          height: 190px;
          right: -60px;
          top: -95px;
          border-radius: 50%;
          background: rgba(
            59,
            130,
            246,
            0.08
          );
        }

        .intro-content {
          position: relative;
          z-index: 1;
        }

        .page-intro h2 {
          margin: 7px 0 0;
          color: #0f172a;
          font-size: 25px;
          font-weight: 700;
          letter-spacing: -0.5px;
        }

        .page-intro p {
          margin: 8px 0 0;
          color: #64748b;
          font-size: 13px;
          font-weight: 400;
          line-height: 1.7;
        }

        .merchant-badge {
          position: relative;
          z-index: 2;
          min-width: 170px;
          padding: 13px 16px;
          border: 1px solid #dbeafe;
          border-radius: 10px;
          background: rgba(
            255,
            255,
            255,
            0.75
          );
          text-align: right;
        }

        .merchant-badge span {
          display: block;
          color: #94a3b8;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .merchant-badge strong {
          display: block;
          margin-top: 5px;
          color: #2563eb;
          font-size: 13px;
          font-weight: 600;
        }

        /* =========================
           LAYOUT
        ========================= */

        .payment-layout {
          display: grid;
          grid-template-columns:
            minmax(0, 1fr)
            330px;
          gap: 20px;
          margin-top: 20px;
        }

        .payment-card,
        .info-card,
        .result-card {
          border: 1px solid #e7ecf2;
          border-radius: 13px;
          background: white;
          box-shadow:
            0 2px 8px
              rgba(
                15,
                23,
                42,
                0.025
              );
        }

        .payment-card {
          padding: 27px;
        }

        .card-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          padding-bottom: 22px;
          margin-bottom: 23px;
          border-bottom: 1px solid #f1f5f9;
        }

        .card-header h3,
        .info-card h3 {
          margin: 6px 0 0;
          color: #0f172a;
          font-size: 20px;
          font-weight: 700;
        }

        .card-header p {
          margin: 6px 0 0;
          color: #94a3b8;
          font-size: 12px;
          font-weight: 400;
        }

        .payment-icon {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 9px;
          background: #eff6ff;
          color: #2563eb;
          font-size: 20px;
          font-weight: 600;
        }

        /* =========================
           FORM
        ========================= */

        .form-group {
          margin-bottom: 21px;
        }

        .form-group label {
          display: block;
          color: #334155;
          font-size: 13px;
          font-weight: 600;
        }

        .field-help {
          display: block;
          margin-top: 4px;
          color: #a1acbb;
          font-size: 11px;
          font-weight: 400;
        }

        .form-group > input,
        .amount-input,
        .currency-field {
          width: 100%;
          height: 48px;
          margin-top: 9px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          background: #fafbfc;
        }

        .form-group > input {
          padding: 0 13px;
          color: #334155;
          outline: none;
          font-family: inherit;
          font-size: 14px;
          font-weight: 400;
        }

        .form-group > input::placeholder,
        .amount-input input::placeholder {
          color: #a1acbb;
        }

        .form-group > input:focus,
        .amount-input:focus-within {
          border-color: #93c5fd;
          background: white;
          box-shadow:
            0 0 0 3px
              rgba(
                59,
                130,
                246,
                0.08
              );
        }

        .amount-input {
          display: flex;
          align-items: center;
          overflow: hidden;
        }

        .amount-input > span {
          display: flex;
          align-items: center;
          height: 100%;
          padding: 0 14px;
          border-right: 1px solid #e2e8f0;
          color: #64748b;
          font-size: 14px;
          font-weight: 600;
        }

        .amount-input input {
          flex: 1;
          height: 100%;
          padding: 0 13px;
          border: 0;
          outline: 0;
          background: transparent;
          color: #334155;
          font-family: inherit;
          font-size: 14px;
          font-weight: 400;
        }

        .currency-field {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 11px;
        }

        .currency-icon {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 7px;
          background: #eff6ff;
          color: #2563eb;
          font-size: 10px;
          font-weight: 700;
        }

        .currency-field strong {
          display: block;
          color: #334155;
          font-size: 14px;
          font-weight: 600;
        }

        .currency-field span {
          display: block;
          margin-top: 2px;
          color: #94a3b8;
          font-size: 11px;
          font-weight: 400;
        }

        /* =========================
           BUTTON
        ========================= */

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 11px;
          padding-top: 5px;
        }

        .primary-button,
        .secondary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          height: 44px;
          padding: 0 18px;
          border-radius: 8px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease,
            border-color 0.2s ease;
        }

        .primary-button {
          border: 0;
          background:
            linear-gradient(
              135deg,
              #2563eb,
              #0ea5e9
            );
          color: white;
          box-shadow:
            0 8px 20px
              rgba(
                37,
                99,
                235,
                0.18
              );
        }

        .primary-button:hover:not(
          :disabled
        ) {
          transform: translateY(-1px);
          box-shadow:
            0 10px 24px
              rgba(
                37,
                99,
                235,
                0.25
              );
        }

        .primary-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .secondary-button {
          border: 1px solid #e2e8f0;
          background: white;
          color: #475569;
        }

        .secondary-button:hover {
          border-color: #bfdbfe;
          color: #2563eb;
        }

        /* =========================
           FLOW
        ========================= */

        .info-card {
          padding: 27px;
        }

        .info-card h3 {
          margin-bottom: 25px;
        }

        .flow-item {
          display: flex;
          align-items: flex-start;
          gap: 11px;
        }

        .flow-number {
          width: 33px;
          height: 33px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 8px;
          background: #eff6ff;
          color: #2563eb;
          font-size: 10px;
          font-weight: 700;
        }

        .flow-item strong {
          display: block;
          color: #334155;
          font-size: 13px;
          font-weight: 600;
        }

        .flow-item span {
          display: block;
          margin-top: 4px;
          color: #94a3b8;
          font-size: 11px;
          font-weight: 400;
          line-height: 1.6;
        }

        .flow-line {
          width: 1px;
          height: 24px;
          margin: 2px 0 2px 16px;
          background: #dbeafe;
        }

        .secure-note {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          margin-top: 25px;
          padding: 13px;
          border-radius: 9px;
          background: #f0fdf4;
          color: #166534;
        }

        .secure-note > div {
          font-size: 13px;
          font-weight: 700;
        }

        .secure-note span {
          font-size: 11px;
          font-weight: 400;
          line-height: 1.6;
        }

        /* =========================
           ERROR
        ========================= */

        .error-state {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          margin-bottom: 20px;
          padding: 13px;
          border: 1px solid #fecaca;
          border-radius: 9px;
          background: #fef2f2;
          color: #b91c1c;
        }

        .error-state > span {
          width: 21px;
          height: 21px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 50%;
          background: #ef4444;
          color: white;
          font-size: 11px;
          font-weight: 700;
        }

        .error-state strong {
          display: block;
          font-size: 12px;
          font-weight: 600;
        }

        .error-state p {
          margin: 4px 0 0;
          font-size: 11px;
          font-weight: 400;
          line-height: 1.5;
        }

        /* =========================
           RESULT
        ========================= */

        .result-card {
          margin-top: 20px;
          padding: 27px;
        }

        .result-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          padding-bottom: 20px;
          border-bottom: 1px solid #f1f5f9;
        }

        .result-header h3 {
          margin: 6px 0 0;
          color: #0f172a;
          font-size: 20px;
          font-weight: 700;
        }

        .result-header p {
          margin: 6px 0 0;
          color: #94a3b8;
          font-size: 11px;
          font-weight: 400;
        }

        .result-status {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 8px 11px;
          border-radius: 999px;
          background: #fff7ed;
          color: #c2410c;
          font-size: 11px;
          font-weight: 700;
        }

        .result-status span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #f97316;
        }

        .result-grid {
          display: grid;
          grid-template-columns:
            repeat(4, 1fr);
          gap: 13px;
          padding: 20px 0;
        }

        .result-item {
          min-width: 0;
          padding: 14px;
          border: 1px solid #f1f5f9;
          border-radius: 9px;
          background: #fafbfc;
        }

        .result-item span {
          display: block;
          color: #94a3b8;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.8px;
        }

        .result-item strong {
          display: block;
          margin-top: 7px;
          overflow: hidden;
          color: #334155;
          font-size: 13px;
          font-weight: 600;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .result-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          padding-top: 3px;
        }

        .button-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid
            rgba(
              255,
              255,
              255,
              0.35
            );
          border-top-color: white;
          border-radius: 50%;
          animation:
            spin 0.7s linear infinite;
        }

        /* =========================
           FOOTER
        ========================= */

        .footer {
          display: flex;
          justify-content: space-between;
          padding: 25px 2px 6px;
          color: #a1acbb;
          font-size: 11px;
          font-weight: 400;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* =========================
           RESPONSIVE
        ========================= */

        @media (max-width: 1100px) {
          .payment-layout {
            grid-template-columns: 1fr;
          }

          .info-card {
            display: none;
          }

          .result-grid {
            grid-template-columns:
              repeat(2, 1fr);
          }
        }

        @media (max-width: 800px) {
          .sidebar {
            display: none;
          }

          .content {
            width: 100%;
            margin-left: 0;
            padding: 25px 20px;
          }

          .page-intro {
            align-items: flex-start;
            flex-direction: column;
            gap: 20px;
          }

          .merchant-badge {
            text-align: left;
          }
        }

        @media (max-width: 520px) {
          .content {
            padding: 20px 15px;
          }

          .profile {
            display: none;
          }

          .topbar h1 {
            font-size: 27px;
          }

          .page-intro {
            padding: 23px;
          }

          .payment-card,
          .info-card,
          .result-card {
            padding: 20px;
          }

          .result-grid {
            grid-template-columns: 1fr;
          }

          .result-actions,
          .form-actions {
            flex-direction: column;
          }

          .primary-button,
          .secondary-button {
            width: 100%;
          }

          .footer {
            flex-direction: column;
            gap: 6px;
          }
        }
      `}</style>
    </main>
  );
}