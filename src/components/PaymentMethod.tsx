'use client';

interface PaymentMethodProps {
  paymentMethod: 'Cash' | 'Credit';
  setPaymentMethod: (method: 'Cash' | 'Credit') => void;
}

export default function PaymentMethod({ paymentMethod, setPaymentMethod }: PaymentMethodProps) {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
      
      <div className="space-y-3">
        <div className="flex space-x-4">
          <button
            onClick={() => setPaymentMethod('Cash')}
            className={`flex-1 py-3 px-4 rounded-md border ${
              paymentMethod === 'Cash'
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-300 bg-white text-gray-700'
            }`}
          >
            Cash
          </button>
          
          <button
            onClick={() => setPaymentMethod('Credit')}
            className={`flex-1 py-3 px-4 rounded-md border ${
              paymentMethod === 'Credit'
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-300 bg-white text-gray-700'
            }`}
          >
            Credit
          </button>
        </div>
        
        {paymentMethod === 'Credit' && (
          <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-sm text-yellow-700">
              This sale will be marked as credit and appear in the mobile app's "View Dues" screen.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}