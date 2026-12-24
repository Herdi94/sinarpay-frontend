
import { Suspense } from 'react';
import PaymentContent from './PaymentContent';

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div style={{ padding: '40px', textAlign: 'center' }}>
          Loading payment page...
        </div>
      }
    >
      <PaymentContent />
    </Suspense>
  );
}
