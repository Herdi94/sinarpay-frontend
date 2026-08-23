'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

type Transaction = {
  id: string;
  referenceNo: string;
  amount: number;
  status:
    | 'ISSUED'
    | 'PAID'
    | 'EXPIRED'
    | 'CANCELLED';
  createDTM: string;
};

function getUsernameFromToken(): string | null {
  const token = localStorage.getItem('accessToken');

  if (!token) {
    return null;
  }

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.username || null;
  } catch {
    return null;
  }
}

function formatAmount(amount: number): string {
  return Number(amount || 0).toLocaleString('id-ID');
}

function formatDate(value: string): string {
  if (!value) {
    return '-';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getStatusClass(
  status: Transaction['status'],
): string {
  switch (status) {
    case 'PAID':
      return 'status status-paid';

    case 'ISSUED':
      return 'status status-issued';

    case 'EXPIRED':
      return 'status status-expired';

    case 'CANCELLED':
      return 'status status-cancelled';

    default:
      return 'status';
  }
}

function getStatusLabel(
  status: Transaction['status'],
): string {
  switch (status) {
    case 'PAID':
      return 'Paid';

    case 'ISSUED':
      return 'Pending';

    case 'EXPIRED':
      return 'Expired';

    case 'CANCELLED':
      return 'Cancelled';

    default:
      return status;
  }
}

export default function TransactionsPage() {
  const router = useRouter();

  const [username, setUsername] = useState('');

  const [transactions, setTransactions] =
    useState<Transaction[]>([]);

  const [search, setSearch] = useState('');

  const [status, setStatus] =
    useState('ALL');

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  useEffect(() => {
    const token =
      localStorage.getItem('accessToken');

    if (!token) {
      router.push('/login');
      return;
    }

    const currentUsername = getUsernameFromToken();

    if (!currentUsername) {
      localStorage.removeItem('accessToken');
      router.replace('/login');
      return;
    }

    setUsername(currentUsername);

    loadTransactions();
  }, [router]);

  async function loadTransactions() {
    try {
      setLoading(true);
      setError('');

      const data =
        await api('/payments');

      console.log(
        'TRANSACTIONS:',
        data,
      );

      setTransactions(
        Array.isArray(data) ? data : [],
      );
    } catch (error) {
      console.error(
        'TRANSACTION ERROR:',
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : 'Failed to load transactions',
      );
    } finally {
      setLoading(false);
    }
  }

  function openPaymentSimulator() {
    router.push(
      `/payment?username=${encodeURIComponent(username)}`,
    );
  }

  const filteredTransactions =
    useMemo(() => {
      return transactions.filter(
        (transaction) => {
          const matchesSearch =
            transaction.referenceNo
              .toLowerCase()
              .includes(
                search.toLowerCase(),
              );

          const matchesStatus =
            status === 'ALL' ||
            transaction.status ===
              status;

          return (
            matchesSearch &&
            matchesStatus
          );
        },
      );
    }, [
      transactions,
      search,
      status,
    ]);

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
            className="nav-item active"
            type="button"
          >
            <span>↔</span>
            Transactions
          </button>

          <button
            className="nav-item"
            type="button"
            onClick={openPaymentSimulator}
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
              Transactions
            </h1>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="refresh-button"
              onClick={
                loadTransactions
              }
              disabled={loading}
            >
              <span className="refresh-icon">
                ↻
              </span>

              <span>
                Refresh
              </span>
            </button>

            <div className="profile">
              <div className="avatar">
                M
              </div>

              <div>
                <strong>
                  Merchant
                </strong>

                <span>
                  Merchant Account
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* PAGE INTRO */}
        <section className="page-intro">
          <div className="intro-content">
            <div className="intro-label">
              TRANSACTION MANAGEMENT
            </div>

            <h2>
              Payment Transactions
            </h2>

            <p>
              View and monitor all payment
              transactions from your
              merchant account.
            </p>
          </div>

          <button
            type="button"
            className="primary-button"
            onClick={openPaymentSimulator}
          >
            <span>＋</span>
            Create Payment
          </button>
        </section>

        {/* FILTER */}
        <section className="filter-card">
          <div className="filter-heading">
            <div>
              <div className="card-label">
                TRANSACTION ACTIVITY
              </div>

              <h3>
                Search & Filter
              </h3>
            </div>

            <div className="result-count">
              {
                filteredTransactions.length
              }
            </div>
          </div>

          <div className="filter-controls">
            <div className="search-wrapper">
              <span className="search-icon">
                ⌕
              </span>

              <input
                type="text"
                placeholder="Search reference number..."
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value,
                  )
                }
              />
            </div>

            <select
              value={status}
              onChange={(event) =>
                setStatus(
                  event.target.value,
                )
              }
            >
              <option value="ALL">
                All Status
              </option>

              <option value="ISSUED">
                Pending
              </option>

              <option value="PAID">
                Paid
              </option>

              <option value="EXPIRED">
                Expired
              </option>

              <option value="CANCELLED">
                Cancelled
              </option>
            </select>
          </div>
        </section>

        {/* TRANSACTION TABLE */}
        <section className="transactions-card">
          <div className="transactions-header">
            <div>
              <div className="card-label">
                PAYMENT HISTORY
              </div>

              <h3>
                All Transactions
              </h3>

              <p>
                Complete payment activity
                from your merchant account.
              </p>
            </div>

            <button
              type="button"
              className="back-button"
              onClick={() =>
                router.push('/dashboard')
              }
            >
              ← Dashboard
            </button>
          </div>

          {loading ? (
            <div className="empty-state">
              <div className="loading-spinner" />

              <span>
                Loading transactions...
              </span>
            </div>
          ) : error ? (
            <div className="error-state">
              <span className="error-icon">
                !
              </span>

              <div>
                <strong>
                  Unable to load transactions
                </strong>

                <p>
                  {error}
                </p>

                <button
                  type="button"
                  onClick={
                    loadTransactions
                  }
                >
                  Try Again
                </button>
              </div>
            </div>
          ) : filteredTransactions.length ===
            0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                ↔
              </div>

              <strong>
                No transactions found
              </strong>

              <span>
                Try another search or
                status filter.
              </span>

              {search ||
              status !== 'ALL' ? (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setSearch('');
                    setStatus('ALL');
                  }}
                >
                  Clear Filters
                </button>
              ) : null}
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>
                      REFERENCE
                    </th>

                    <th>
                      AMOUNT
                    </th>

                    <th>
                      STATUS
                    </th>

                    <th>
                      DATE
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTransactions.map(
                    (transaction) => (
                      <tr
                        key={
                          transaction.id
                        }
                      >
                        <td>
                          <div className="reference">
                            <div className="transaction-icon">
                              #
                            </div>

                            <div>
                              <strong>
                                {
                                  transaction.referenceNo
                                }
                              </strong>

                              <span>
                                Payment
                                transaction
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <strong className="amount">
                            Rp{' '}
                            {formatAmount(
                              transaction.amount,
                            )}
                          </strong>
                        </td>

                        <td>
                          <span
                            className={getStatusClass(
                              transaction.status,
                            )}
                          >
                            <span className="status-dot" />

                            {getStatusLabel(
                              transaction.status,
                            )}
                          </span>
                        </td>

                        <td className="date">
                          {formatDate(
                            transaction.createDTM,
                          )}
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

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
        .dashboard {
          min-height: 100vh;
          display: flex;
          background: #f6f8fc;
          color: #0f172a;
          font-family:
            Inter,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
          font-size: 14px;
        }

        /* =========================
           SIDEBAR
        ========================= */

        .sidebar {
          position: fixed;
          inset: 0 auto 0 0;
          width: 238px;
          display: flex;
          flex-direction: column;
          padding: 24px 15px;
          box-sizing: border-box;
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
          gap: 11px;
          padding: 5px 10px 35px;
        }

        .logo {
          width: 42px;
          height: 42px;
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
          font-size: 20px;
          font-weight: 800;
          box-shadow:
            0 8px 24px
              rgba(37, 99, 235, 0.28);
        }

        .brand-name {
          color: white;
          font-size: 19px;
          font-weight: 800;
          letter-spacing: -0.4px;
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
        }

        .navigation {
          flex: 1;
        }

        .nav-label {
          padding: 0 12px;
          margin: 3px 0 9px;
          color: rgba(
            255,
            255,
            255,
            0.35
          );
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.2px;
        }

        .nav-label.second {
          margin-top: 28px;
        }

        .nav-item {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          margin-bottom: 4px;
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
          font-size: 13px;
          cursor: pointer;
          transition:
            background 0.2s ease,
            color 0.2s ease;
        }

        .nav-item span {
          width: 19px;
          text-align: center;
          font-size: 15px;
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
          box-shadow:
            inset 2px 0 0 #38bdf8;
        }

        .sidebar-footer {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 15px 10px 5px;
          border-top: 1px solid
            rgba(
              255,
              255,
              255,
              0.07
            );
        }

        .secure-icon {
          width: 29px;
          height: 29px;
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
          font-size: 12px;
        }

        .sidebar-footer strong {
          display: block;
          color: rgba(
            255,
            255,
            255,
            0.78
          );
          font-size: 11px;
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
        }

        /* =========================
           CONTENT
        ========================= */

        .content {
          width: calc(100% - 238px);
          margin-left: 238px;
          padding: 32px 40px;
          box-sizing: border-box;
        }

        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 27px;
        }

        .page-label,
        .card-label,
        .intro-label {
          color: #94a3b8;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.2px;
        }

        .topbar h1 {
          margin: 6px 0 0;
          color: #0f172a;
          font-size: 28px;
          font-weight: 800;
          letter-spacing: -0.8px;
        }

        .topbar-right {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        /* =========================
           REFRESH
        ========================= */

        .refresh-button {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 13px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          background: white;
          color: #475569;
          font-size: 13px;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .refresh-button:hover:not(
          :disabled
        ) {
          border-color: #bfdbfe;
          color: #2563eb;
          background: #f8fbff;
        }

        .refresh-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .refresh-icon {
          font-size: 17px;
        }

        /* =========================
           PROFILE
        ========================= */

        .profile {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .avatar {
          width: 38px;
          height: 38px;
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
          font-size: 13px;
          font-weight: 800;
        }

        .profile strong {
          display: block;
          color: #1e293b;
          font-size: 13px;
        }

        .profile span {
          display: block;
          margin-top: 2px;
          color: #94a3b8;
          font-size: 11px;
        }

        /* =========================
           PAGE INTRO
        ========================= */

        .page-intro {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          overflow: hidden;
          padding: 27px 30px;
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
          width: 180px;
          height: 180px;
          right: -60px;
          top: -90px;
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
          font-size: 22px;
          font-weight: 800;
          letter-spacing: -0.5px;
        }

        .page-intro p {
          margin: 8px 0 0;
          color: #64748b;
          font-size: 13px;
          line-height: 1.6;
        }

        .primary-button {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 18px;
          border: 0;
          border-radius: 9px;
          background:
            linear-gradient(
              135deg,
              #2563eb,
              #0ea5e9
            );
          color: white;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          box-shadow:
            0 8px 20px
              rgba(
                37,
                99,
                235,
                0.2
              );
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .primary-button:hover {
          transform: translateY(-1px);
          box-shadow:
            0 10px 25px
              rgba(
                37,
                99,
                235,
                0.28
              );
        }

        /* =========================
           FILTER
        ========================= */

        .filter-card {
          margin-top: 18px;
          padding: 22px 24px;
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

        .filter-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
        }

        .filter-heading h3 {
          margin: 6px 0 0;
          color: #0f172a;
          font-size: 17px;
          font-weight: 800;
        }

        .result-count {
          min-width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 9px;
          box-sizing: border-box;
          border-radius: 8px;
          background: #eff6ff;
          color: #2563eb;
          font-size: 12px;
          font-weight: 800;
        }

        .filter-controls {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 17px;
        }

        .search-wrapper {
          position: relative;
          flex: 1;
        }

        .search-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          font-size: 18px;
          pointer-events: none;
        }

        .search-wrapper input,
        .filter-controls select {
          height: 42px;
          box-sizing: border-box;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          background: #fafbfc;
          color: #334155;
          outline: none;
          font-size: 13px;
          transition:
            border-color 0.2s ease,
            box-shadow 0.2s ease,
            background 0.2s ease;
        }

        .search-wrapper input {
          width: 100%;
          padding: 0 14px 0 39px;
        }

        .search-wrapper input::placeholder {
          color: #a1acbb;
        }

        .search-wrapper input:focus,
        .filter-controls select:focus {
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

        .filter-controls select {
          min-width: 160px;
          padding: 0 12px;
          cursor: pointer;
        }

        /* =========================
           TRANSACTIONS CARD
        ========================= */

        .transactions-card {
          margin-top: 18px;
          overflow: hidden;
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

        .transactions-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 24px;
        }

        .transactions-header h3 {
          margin: 6px 0 0;
          color: #0f172a;
          font-size: 17px;
          font-weight: 800;
        }

        .transactions-header p {
          margin: 6px 0 0;
          color: #94a3b8;
          font-size: 12px;
          line-height: 1.5;
        }

        .back-button {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 9px 13px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          background: white;
          color: #475569;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .back-button:hover {
          border-color: #bfdbfe;
          color: #2563eb;
          background: #f8fbff;
        }

        /* =========================
           TABLE
        ========================= */

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        th {
          padding: 13px 24px;
          border-top: 1px solid #f1f5f9;
          border-bottom: 1px solid #f1f5f9;
          background: #fafbfc;
          color: #94a3b8;
          text-align: left;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.8px;
        }

        td {
          padding: 16px 24px;
          border-bottom: 1px solid #f1f5f9;
          font-size: 13px;
        }

        tbody tr {
          transition: background 0.15s ease;
        }

        tbody tr:hover {
          background: #fafcff;
        }

        tbody tr:last-child td {
          border-bottom: 0;
        }

        .reference {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .transaction-icon {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 8px;
          background: #eff6ff;
          color: #2563eb;
          font-size: 12px;
          font-weight: 800;
        }

        .reference strong {
          display: block;
          color: #1e293b;
          font-size: 13px;
          font-weight: 700;
        }

        .reference span {
          display: block;
          margin-top: 3px;
          color: #a1acbb;
          font-size: 11px;
        }

        .amount {
          color: #1e293b;
          font-size: 13px;
        }

        /* =========================
           STATUS
        ========================= */

        .status {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 700;
        }

        .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
        }

        .status-paid {
          background: #ecfdf5;
          color: #15803d;
        }

        .status-paid .status-dot {
          background: #22c55e;
        }

        .status-issued {
          background: #fff7ed;
          color: #c2410c;
        }

        .status-issued .status-dot {
          background: #f97316;
        }

        .status-expired,
        .status-cancelled {
          background: #fef2f2;
          color: #b91c1c;
        }

        .status-expired .status-dot,
        .status-cancelled .status-dot {
          background: #ef4444;
        }

        .date {
          color: #64748b;
          font-size: 13px;
        }

        /* =========================
           STATES
        ========================= */

        .empty-state {
          min-height: 250px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          gap: 8px;
          color: #94a3b8;
          font-size: 13px;
        }

        .empty-state strong {
          color: #475569;
          font-size: 15px;
        }

        .empty-icon {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 5px;
          border-radius: 12px;
          background: #f1f5f9;
          color: #94a3b8;
          font-size: 18px;
        }

        .loading-spinner {
          width: 22px;
          height: 22px;
          border: 2px solid #dbeafe;
          border-top-color: #2563eb;
          border-radius: 50%;
          animation:
            spin 0.7s linear infinite;
        }

        .error-state {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          margin: 0 24px 24px;
          padding: 15px;
          border: 1px solid #fecaca;
          border-radius: 9px;
          background: #fef2f2;
          color: #b91c1c;
          font-size: 13px;
        }

        .error-icon {
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 50%;
          background: #ef4444;
          color: white;
          font-size: 11px;
          font-weight: 800;
        }

        .error-state strong {
          display: block;
          font-size: 13px;
        }

        .error-state p {
          margin: 4px 0 9px;
          line-height: 1.5;
        }

        .error-state button {
          padding: 7px 10px;
          border: 1px solid #fecaca;
          border-radius: 6px;
          background: white;
          color: #b91c1c;
          font-size: 11px;
          cursor: pointer;
        }

        .error-state button:hover {
          background: #fff7f7;
        }

        .secondary-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: 9px;
          padding: 9px 13px;
          border: 1px solid #dbe3ec;
          border-radius: 8px;
          background: white;
          color: #1e293b;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .secondary-button:hover {
          border-color: #bfdbfe;
          color: #2563eb;
        }

        /* =========================
           FOOTER
        ========================= */

        .footer {
          display: flex;
          justify-content: space-between;
          padding: 24px 2px 5px;
          color: #a1acbb;
          font-size: 11px;
        }

        /* =========================
           ANIMATION
        ========================= */

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* =========================
           RESPONSIVE
        ========================= */

        @media (max-width: 900px) {
          .content {
            padding: 25px;
          }
        }

        @media (max-width: 800px) {
          .sidebar {
            display: none;
          }

          .content {
            width: 100%;
            margin-left: 0;
            padding: 22px 18px;
          }

          .topbar-right
            .refresh-button
            span {
            display: none;
          }

          .page-intro {
            align-items: flex-start;
            flex-direction: column;
            gap: 18px;
          }

          .filter-controls {
            flex-direction: column;
            align-items: stretch;
          }

          .filter-controls select {
            width: 100%;
          }
        }

        @media (max-width: 520px) {
          .content {
            padding: 18px 14px;
          }

          .profile {
            display: none;
          }

          .topbar h1 {
            font-size: 24px;
          }

          .page-intro {
            padding: 23px;
          }

          .page-intro h2 {
            font-size: 20px;
          }

          .transactions-header {
            align-items: flex-start;
            gap: 15px;
          }

          .footer {
            flex-direction: column;
            gap: 6px;
          }

          th,
          td {
            padding-left: 15px;
            padding-right: 15px;
          }
        }
      `}</style>
    </main>
  );
}