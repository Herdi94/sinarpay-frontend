'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

type TransactionStatus =
  | 'ISSUED'
  | 'PAID'
  | 'EXPIRED'
  | 'CANCELLED'
  | 'FAILED';

type Transaction = {
  id: string;
  referenceNo: string;
  amount: number;
  status: TransactionStatus;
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

function getStatusClass(status: TransactionStatus): string {
  switch (status) {
    case 'PAID':
      return 'status status-paid';

    case 'ISSUED':
      return 'status status-issued';

    case 'EXPIRED':
      return 'status status-expired';

    case 'CANCELLED':
      return 'status status-cancelled';

    case 'FAILED':
      return 'status status-failed';

    default:
      return 'status';
  }
}

function getStatusLabel(status: TransactionStatus): string {
  switch (status) {
    case 'PAID':
      return 'Paid';

    case 'ISSUED':
      return 'Pending';

    case 'EXPIRED':
      return 'Expired';

    case 'CANCELLED':
      return 'Cancelled';

    case 'FAILED':
      return 'Failed';

    default:
      return status;
  }
}

export default function DashboardPage() {
  const router = useRouter();

  const [authorized, setAuthorized] = useState(false);
  const [username, setUsername] = useState('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('accessToken');

    if (!token) {
      router.replace('/login');
      return;
    }

    const currentUsername = getUsernameFromToken();

    if (!currentUsername) {
      localStorage.removeItem('accessToken');
      router.replace('/login');
      return;
    }

    setUsername(currentUsername);
    setAuthorized(true);

    loadTransactions();
  }, [router]);

  async function loadTransactions() {
    try {
      setLoading(true);
      setError('');

      const data = await api('/payments');

      setTransactions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('DASHBOARD ERROR:', error);

      setError(
        error instanceof Error
          ? error.message
          : 'Failed to load transactions',
      );
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('accessToken');
    router.replace('/login');
  }

  function openPaymentSimulator() {
    router.push(
      `/payment?username=${encodeURIComponent(username)}`,
    );
  }

  if (!authorized) {
    return null;
  }

  const totalTransaction = transactions.length;

  const successfulTransactions = transactions.filter(
    (transaction) => transaction.status === 'PAID',
  ).length;

  const pendingTransactions = transactions.filter(
    (transaction) => transaction.status === 'ISSUED',
  ).length;

  const failedTransactions = transactions.filter(
    (transaction) =>
      transaction.status === 'FAILED' ||
      transaction.status === 'CANCELLED' ||
      transaction.status === 'EXPIRED',
  ).length;

  const totalPaymentVolume = transactions
    .filter(
      (transaction) => transaction.status === 'PAID',
    )
    .reduce(
      (total, transaction) =>
        total + Number(transaction.amount || 0),
      0,
    );

  const successRate =
    totalTransaction === 0
      ? 0
      : Math.round(
          (successfulTransactions / totalTransaction) * 100,
        );

  const recentTransactions = [...transactions]
    .sort(
      (a, b) =>
        new Date(b.createDTM).getTime() -
        new Date(a.createDTM).getTime(),
    )
    .slice(0, 5);

  return (
    <main className="dashboard">
      {/* =========================
          SIDEBAR
          ========================= */}

      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="logo">S</div>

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
            className="nav-item active"
            type="button"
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
            onClick={handleLogout}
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

      {/* =========================
          MAIN CONTENT
          ========================= */}

      <section className="content">
        {/* TOPBAR */}

        <header className="topbar">
          <div>
            <div className="page-label">
              MERCHANT PORTAL
            </div>

            <h1>Dashboard</h1>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="refresh-button"
              onClick={loadTransactions}
              disabled={loading}
            >
              <span className="refresh-icon">
                ↻
              </span>

              <span>Refresh</span>
            </button>

            <div className="profile">
              <div className="avatar">
                {username
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <strong>{username}</strong>

                <span>Merchant</span>
              </div>
            </div>
          </div>
        </header>

        {/* WELCOME */}

        <section className="welcome-card">
          <div className="welcome-content">
            <div className="welcome-label">
              GOOD TO SEE YOU
            </div>

            <h2>
              Welcome back, {username}
            </h2>

            <p>
              Monitor your payment activity
              and merchant transactions from
              one place.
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

        {/* METRICS */}

        <section className="metrics">
          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-icon blue">
                Rp
              </span>

              <span className="metric-caption">
                PAYMENT VOLUME
              </span>
            </div>

            <div className="metric-value amount-value">
              Rp {formatAmount(totalPaymentVolume)}
            </div>

            <div className="metric-description">
              Total successful payments
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-icon green">
                ✓
              </span>

              <span className="metric-caption">
                SUCCESS RATE
              </span>
            </div>

            <div className="metric-value">
              {successRate}%
            </div>

            <div className="metric-description">
              Successful transactions
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-icon purple">
                #
              </span>

              <span className="metric-caption">
                TRANSACTIONS
              </span>
            </div>

            <div className="metric-value">
              {totalTransaction}
            </div>

            <div className="metric-description">
              Total payment transactions
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-top">
              <span className="metric-icon orange">
                ◷
              </span>

              <span className="metric-caption">
                PENDING
              </span>
            </div>

            <div className="metric-value">
              {pendingTransactions}
            </div>

            <div className="metric-description">
              Awaiting payment
            </div>
          </div>
        </section>

        {/* OVERVIEW */}

        <section className="overview-grid">
          <div className="overview-card">
            <div className="card-header">
              <div>
                <div className="card-label">
                  PAYMENT OVERVIEW
                </div>

                <h3>
                  Transaction Summary
                </h3>
              </div>

              <div className="summary-total">
                {totalTransaction}
              </div>
            </div>

            <div className="summary-list">
              <div className="summary-item">
                <div className="summary-left">
                  <span className="summary-dot green" />
                  <span>Successful</span>
                </div>

                <strong>
                  {successfulTransactions}
                </strong>
              </div>

              <div className="summary-item">
                <div className="summary-left">
                  <span className="summary-dot orange" />
                  <span>Pending</span>
                </div>

                <strong>
                  {pendingTransactions}
                </strong>
              </div>

              <div className="summary-item">
                <div className="summary-left">
                  <span className="summary-dot red" />
                  <span>Failed / Cancelled</span>
                </div>

                <strong>
                  {failedTransactions}
                </strong>
              </div>
            </div>
          </div>

          {/* PAYMENT SIMULATOR */}

          <div className="action-card">
            <div className="action-icon">
              ⇄
            </div>

            <div className="action-content">
              <div className="card-label">
                PAYMENT SIMULATOR
              </div>

              <h3>
                Create a payment
              </h3>

              <p>
                Test a new payment transaction
                using your merchant account.
              </p>

              <button
                type="button"
                className="secondary-button"
                onClick={openPaymentSimulator}
              >
                Open Simulator
                <span>→</span>
              </button>
            </div>
          </div>
        </section>

        {/* TRANSACTIONS */}

        <section className="transactions-card">
          <div className="transactions-header">
            <div>
              <div className="card-label">
                TRANSACTION ACTIVITY
              </div>

              <h3>
                Recent Transactions
              </h3>

              <p>
                Latest payment activity from
                your merchant account.
              </p>
            </div>

            <button
              type="button"
              className="view-all"
              onClick={() =>
                router.push('/transactions')
              }
            >
              View all
              <span>→</span>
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
              <span>!</span>

              <div>
                <strong>
                  Unable to load transactions
                </strong>

                <p>{error}</p>
              </div>
            </div>
          ) : recentTransactions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                ↔
              </div>

              <strong>
                No transactions yet
              </strong>

              <span>
                Create your first payment to
                see it here.
              </span>

              <button
                type="button"
                className="secondary-button"
                onClick={openPaymentSimulator}
              >
                Create Payment
              </button>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>REFERENCE</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                    <th>DATE</th>
                  </tr>
                </thead>

                <tbody>
                  {recentTransactions.map(
                    (transaction) => (
                      <tr
                        key={transaction.id}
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
                                Payment transaction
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

      {/* =========================
          STYLES
          ========================= */}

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
        }

        /* SIDEBAR */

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
          width: 40px;
          height: 40px;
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
          font-size: 19px;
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
          margin-top: 2px;
          color: rgba(255, 255, 255, 0.4);
          font-size: 10px;
        }

        .navigation {
          flex: 1;
        }

        .nav-label {
          padding: 0 12px;
          margin: 3px 0 9px;
          color: rgba(255, 255, 255, 0.3);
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
          color: rgba(255, 255, 255, 0.54);
          text-align: left;
          font-size: 13px;
          cursor: pointer;
          transition:
            background 0.2s ease,
            color 0.2s ease,
            transform 0.2s ease;
        }

        .nav-item span {
          width: 18px;
          text-align: center;
          font-size: 15px;
        }

        .nav-item:hover {
          background: rgba(255, 255, 255, 0.06);
          color: white;
        }

        .nav-item.active {
          background:
            linear-gradient(
              90deg,
              rgba(37, 99, 235, 0.26),
              rgba(14, 165, 233, 0.1)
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
            rgba(255, 255, 255, 0.07);
        }

        .secure-icon {
          width: 27px;
          height: 27px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 8px;
          background: rgba(34, 197, 94, 0.1);
          color: #4ade80;
          font-size: 11px;
        }

        .sidebar-footer strong {
          display: block;
          color: rgba(255, 255, 255, 0.75);
          font-size: 10px;
        }

        .sidebar-footer span {
          display: block;
          margin-top: 2px;
          color: rgba(255, 255, 255, 0.34);
          font-size: 9px;
        }

        /* CONTENT */

        .content {
          width: calc(100% - 238px);
          margin-left: 238px;
          padding: 30px 40px;
          box-sizing: border-box;
        }

        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 25px;
        }

        .page-label,
        .card-label,
        .welcome-label {
          color: #94a3b8;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.2px;
        }

        .topbar h1 {
          margin: 5px 0 0;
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

        .refresh-button {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 9px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          background: white;
          color: #475569;
          font-size: 12px;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .refresh-button:hover:not(:disabled) {
          border-color: #bfdbfe;
          color: #2563eb;
        }

        .refresh-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .refresh-icon {
          font-size: 16px;
        }

        .profile {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .avatar {
          width: 36px;
          height: 36px;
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
          box-shadow:
            0 5px 14px
              rgba(37, 99, 235, 0.18);
        }

        .profile strong {
          display: block;
          color: #1e293b;
          font-size: 12px;
        }

        .profile span {
          display: block;
          margin-top: 2px;
          color: #94a3b8;
          font-size: 10px;
        }

        /* WELCOME */

        .welcome-card {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          overflow: hidden;
          padding: 28px 30px;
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

        .welcome-card::before {
          content: "";
          position: absolute;
          width: 230px;
          height: 230px;
          right: -85px;
          top: -115px;
          border-radius: 50%;
          background: rgba(59, 130, 246, 0.08);
        }

        .welcome-card::after {
          content: "";
          position: absolute;
          width: 120px;
          height: 120px;
          right: 80px;
          bottom: -95px;
          border-radius: 50%;
          background: rgba(14, 165, 233, 0.06);
        }

        .welcome-content {
          position: relative;
          z-index: 1;
        }

        .welcome-card h2 {
          margin: 7px 0 0;
          color: #0f172a;
          font-size: 24px;
          font-weight: 800;
          letter-spacing: -0.5px;
        }

        .welcome-card p {
          margin: 8px 0 0;
          color: #64748b;
          font-size: 12px;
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
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          box-shadow:
            0 8px 20px
              rgba(37, 99, 235, 0.2);
          transition: 0.2s ease;
        }

        .primary-button:hover {
          transform: translateY(-1px);
          box-shadow:
            0 11px 25px
              rgba(37, 99, 235, 0.27);
        }

        /* METRICS */

        .metrics {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
          margin-top: 18px;
        }

        .metric-card {
          padding: 20px;
          border: 1px solid #e7ecf2;
          border-radius: 13px;
          background: white;
          box-shadow:
            0 4px 18px
              rgba(15, 23, 42, 0.025);
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .metric-card:hover {
          transform: translateY(-2px);
          box-shadow:
            0 8px 24px
              rgba(15, 23, 42, 0.06);
        }

        .metric-top {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .metric-icon {
          width: 31px;
          height: 31px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 9px;
          font-size: 11px;
          font-weight: 800;
        }

        .metric-icon.blue {
          background: #eff6ff;
          color: #2563eb;
        }

        .metric-icon.green {
          background: #ecfdf5;
          color: #16a34a;
        }

        .metric-icon.purple {
          background: #f5f3ff;
          color: #7c3aed;
        }

        .metric-icon.orange {
          background: #fff7ed;
          color: #ea580c;
        }

        .metric-caption {
          color: #94a3b8;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.8px;
        }

        .metric-value {
          margin-top: 15px;
          color: #0f172a;
          font-size: 25px;
          font-weight: 800;
          letter-spacing: -0.7px;
        }

        .amount-value {
          font-size: 21px;
        }

        .metric-description {
          margin-top: 5px;
          color: #94a3b8;
          font-size: 11px;
        }

        /* OVERVIEW */

        .overview-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
          margin-top: 18px;
        }

        .overview-card,
        .action-card {
          min-height: 190px;
          padding: 23px;
          box-sizing: border-box;
          border: 1px solid #e7ecf2;
          border-radius: 13px;
          background: white;
        }

        .card-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
        }

        .card-header h3,
        .action-card h3,
        .transactions-header h3 {
          margin: 5px 0 0;
          color: #0f172a;
          font-size: 17px;
          font-weight: 800;
          letter-spacing: -0.2px;
        }

        .summary-total {
          min-width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 8px;
          box-sizing: border-box;
          border-radius: 8px;
          background: #f1f5f9;
          color: #475569;
          font-size: 11px;
          font-weight: 800;
        }

        .summary-list {
          margin-top: 18px;
        }

        .summary-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px solid #f1f5f9;
          color: #475569;
          font-size: 12px;
        }

        .summary-item:last-child {
          border-bottom: 0;
        }

        .summary-left {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .summary-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
        }

        .summary-dot.green {
          background: #22c55e;
        }

        .summary-dot.orange {
          background: #f97316;
        }

        .summary-dot.red {
          background: #ef4444;
        }

        .summary-item strong {
          color: #0f172a;
          font-size: 12px;
        }

        /* ACTION */

        .action-card {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          border: 0;
          background:
            linear-gradient(
              135deg,
              #0b1b30 0%,
              #102a4c 100%
            );
          color: white;
        }

        .action-icon {
          width: 43px;
          height: 43px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border: 1px solid
            rgba(96, 165, 250, 0.12);
          border-radius: 11px;
          background: rgba(96, 165, 250, 0.1);
          color: #60a5fa;
          font-size: 19px;
        }

        .action-content {
          position: relative;
          z-index: 1;
        }

        .action-card .card-label {
          color: #60a5fa;
        }

        .action-card h3 {
          color: white;
          font-size: 19px;
        }

        .action-card p {
          max-width: 380px;
          margin: 7px 0 15px;
          color: rgba(255, 255, 255, 0.48);
          font-size: 12px;
          line-height: 1.6;
        }

        .secondary-button {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border: 1px solid #dbe3ec;
          border-radius: 8px;
          background: white;
          color: #1e293b;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .secondary-button:hover {
          transform: translateY(-1px);
          border-color: #bfdbfe;
        }

        .action-card .secondary-button {
          border-color: rgba(255, 255, 255, 0.12);
          background: rgba(255, 255, 255, 0.08);
          color: white;
        }

        .action-card .secondary-button:hover {
          background: rgba(255, 255, 255, 0.13);
        }

        /* TRANSACTIONS */

        .transactions-card {
          margin-top: 18px;
          overflow: hidden;
          border: 1px solid #e7ecf2;
          border-radius: 13px;
          background: white;
        }

        .transactions-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 23px;
        }

        .transactions-header p {
          margin: 6px 0 0;
          color: #94a3b8;
          font-size: 11px;
        }

        .view-all {
          display: flex;
          align-items: center;
          gap: 7px;
          border: 0;
          background: transparent;
          color: #2563eb;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .view-all:hover {
          color: #1d4ed8;
        }

        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        th {
          padding: 12px 23px;
          border-top: 1px solid #f1f5f9;
          border-bottom: 1px solid #f1f5f9;
          background: #fafbfc;
          color: #94a3b8;
          text-align: left;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.8px;
        }

        td {
          padding: 15px 23px;
          border-bottom: 1px solid #f1f5f9;
          font-size: 12px;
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
          gap: 10px;
        }

        .transaction-icon {
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 8px;
          background: #eff6ff;
          color: #2563eb;
          font-size: 10px;
          font-weight: 800;
        }

        .reference strong {
          display: block;
          color: #1e293b;
          font-size: 12px;
        }

        .reference span {
          display: block;
          margin-top: 3px;
          color: #a1acbb;
          font-size: 10px;
        }

        .amount {
          color: #1e293b;
          font-size: 12px;
        }

        .status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 9px;
          border-radius: 999px;
          font-size: 10px;
          font-weight: 700;
        }

        .status-dot {
          width: 5px;
          height: 5px;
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
        .status-cancelled,
        .status-failed {
          background: #fef2f2;
          color: #b91c1c;
        }

        .status-expired .status-dot,
        .status-cancelled .status-dot,
        .status-failed .status-dot {
          background: #ef4444;
        }

        .date {
          color: #64748b;
          font-size: 11px;
        }

        /* EMPTY / ERROR */

        .empty-state {
          min-height: 220px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          gap: 8px;
          color: #94a3b8;
          font-size: 11px;
        }

        .empty-state strong {
          color: #475569;
          font-size: 13px;
        }

        .empty-icon {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 5px;
          border-radius: 12px;
          background: #f1f5f9;
          color: #94a3b8;
          font-size: 16px;
        }

        .loading-spinner {
          width: 20px;
          height: 20px;
          border: 2px solid #dbeafe;
          border-top-color: #2563eb;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        .error-state {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin: 0 23px 23px;
          padding: 13px;
          border: 1px solid #fecaca;
          border-radius: 9px;
          background: #fef2f2;
          color: #b91c1c;
          font-size: 11px;
        }

        .error-state > span {
          width: 18px;
          height: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 50%;
          background: #ef4444;
          color: white;
          font-size: 9px;
          font-weight: 800;
        }

        .error-state strong {
          display: block;
        }

        .error-state p {
          margin: 3px 0 0;
        }

        /* FOOTER */

        .footer {
          display: flex;
          justify-content: space-between;
          padding: 22px 2px 5px;
          color: #a1acbb;
          font-size: 10px;
        }

        /* ANIMATION */

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* RESPONSIVE */

        @media (max-width: 1100px) {
          .metrics {
            grid-template-columns: repeat(2, 1fr);
          }

          .overview-grid {
            grid-template-columns: 1fr;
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

          .welcome-card {
            align-items: flex-start;
            flex-direction: column;
            gap: 20px;
          }

          .metrics {
            grid-template-columns: 1fr 1fr;
          }
        }

        @media (max-width: 520px) {
          .content {
            padding: 18px 14px;
          }

          .metrics {
            grid-template-columns: 1fr;
          }

          .topbar {
            align-items: flex-start;
          }

          .profile {
            display: none;
          }

          .topbar h1 {
            font-size: 24px;
          }

          .welcome-card {
            padding: 23px;
          }

          .welcome-card h2 {
            font-size: 20px;
          }

          .transactions-header {
            align-items: flex-start;
            gap: 15px;
          }

          .footer {
            flex-direction: column;
            gap: 5px;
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