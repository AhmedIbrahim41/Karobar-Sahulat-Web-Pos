'use client';

import { CartItem } from '@/types';

interface CartProps {
  cart: CartItem[];
  onRemove: (productId: string) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  total: number;
}

export default function Cart({ cart, onRemove, onUpdateQuantity, total }: CartProps) {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Cart ({cart.length} items)</h2>

      {cart.length === 0 ? (
        <p className="text-gray-500 text-center py-4">Your cart is empty</p>
      ) : (
        <div className="space-y-3">
          <ul className="max-h-64 overflow-y-auto">
            {cart.map((item) => (
              <li
                key={item.product?._id || `unknown-${Math.random()}`}
                className="flex justify-between items-center p-3 border-b border-gray-200"
              >
                <div className="flex-1">
                  <h3 className="font-medium">{item.product?.name || 'Unknown Product'}</h3>
                  <p className="text-sm text-gray-600">
                    Rs. {(item.product?.sellingPrice || item.product?.price || 0)} × {item.quantity}
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => item.product?._id && onUpdateQuantity(item.product._id, item.quantity - 1)}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 hover:bg-gray-300"
                    disabled={!item.product?._id}
                  >
                    -
                  </button>

                  <span className="w-8 text-center">{item.quantity}</span>

                  <button
                    onClick={() => item.product?._id && onUpdateQuantity(item.product._id, item.quantity + 1)}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 hover:bg-gray-300"
                    disabled={!item.product?._id}
                  >
                    +
                  </button>

                  <button
                    onClick={() => item.product?._id && onRemove(item.product._id)}
                    className="ml-2 px-3 py-1 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
                    disabled={!item.product?._id}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-gray-200">
            <div className="flex justify-between text-lg font-semibold">
              <span>Total:</span>
              <span>Rs. {total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}