'use client';

import { useState, useEffect } from 'react';

interface CustomerInfoProps {
  customerName: string;
  setCustomerName: (name: string) => void;
  onShowHistory: () => void;
}

export default function CustomerInfo({ customerName, setCustomerName, onShowHistory }: CustomerInfoProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Mock customer data for suggestions
  const mockCustomers = [
    'Ali Ahmed',
    'Fatima Khan',
    'Muhammad Hassan',
    'Ayesha Malik',
    'Umar Farooq',
    'Zainab Shah',
    'Bilal Riaz',
    'Sanaullah Khan',
  ];

  useEffect(() => {
    if (customerName.trim() === '') {
      setSuggestions([]);
      return;
    }

    const filtered = mockCustomers.filter(customer =>
      customer.toLowerCase().includes(customerName.toLowerCase())
    );
    setSuggestions(filtered.slice(0, 5)); // Show only first 5 suggestions
  }, [customerName]);

  const handleSelectCustomer = (name: string) => {
    setCustomerName(name);
    setShowSuggestions(false);
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Customer Information</h2>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Customer Name (Optional)
        </label>
        <div className="relative">
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            onFocus={() => customerName && setShowSuggestions(true)}
            placeholder="Enter customer name..."
            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          {showSuggestions && suggestions.length > 0 && (
            <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md shadow-lg mt-1 max-h-60 overflow-y-auto">
              {suggestions.map((suggestion, index) => (
                <li
                  key={index}
                  onClick={() => handleSelectCustomer(suggestion)}
                  className="p-2 hover:bg-gray-100 cursor-pointer"
                >
                  {suggestion}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      
      <button
        onClick={onShowHistory}
        className="w-full py-2 px-4 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
      >
        View Customer History
      </button>
    </div>
  );
}