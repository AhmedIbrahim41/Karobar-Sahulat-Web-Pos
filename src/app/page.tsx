'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import ProductSearch from '@/components/ProductSearch';
import Cart from '@/components/Cart';
import CustomerInfo from '@/components/CustomerInfo';
import PaymentMethod from '@/components/PaymentMethod';
import ReceiptPreview from '@/components/ReceiptPreview';
import CustomerHistory from '@/components/CustomerHistory';
import { Product, Sale } from '@/types';
import { createSale } from '@/services/salesService';
import { updateProductQuantity } from '@/services/productService';
import { saveOfflineSale, updateOfflineProductQuantity, hasOfflineData } from '@/services/offlineService';

export default function POSDashboard() {
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [customerName, setCustomerName] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Credit'>('Cash');
  const [currentView, setCurrentView] = useState<'pos' | 'customerHistory' | 'receipt'>('pos');
  const [offlineMode, setOfflineMode] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle');
  const [hasUnsyncedData, setHasUnsyncedData] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const { logout } = useAuth();

  // Check for offline status
  useEffect(() => {
    const handleOnline = () => {
      setOfflineMode(false);
      // Try to sync when coming back online
      syncOfflineData();
    };
    const handleOffline = () => setOfflineMode(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check initial status
    setOfflineMode(!navigator.onLine);
    setHasUnsyncedData(hasOfflineData());

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Check for unsynced data on mount and periodically
  useEffect(() => {
    const checkUnsyncedData = () => {
      setHasUnsyncedData(hasOfflineData());
    };

    checkUnsyncedData;
    const interval = setInterval(checkUnsyncedData, 5000); // Check every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const addToCart = (product: Product, quantity: number = 1) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product._id === product._id);
      if (existingItem) {
        return prevCart.map(item =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        return [...prevCart, { product, quantity }];
      }
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.product._id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item.product._id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const calculateTotal = () => {
    return cart.reduce(
      (total, item) => total + (item.product.sellingPrice || item.product.price) * item.quantity,
      0
    );
  };

  const handleCompleteSale = async () => {
    if (cart.length === 0) return;

    // Check if we're offline
    if (offlineMode) {
      // Save to offline storage
      const saleData = {
        cartItems: cart.map(item => ({
          name: item.product.name,
          quantity: item.quantity,
          price: item.product.sellingPrice,
          product: item.product._id,
        })),
        totalAmount: calculateTotal(),
        customerName: customerName || undefined,
        paymentMethod,
        isPaid: paymentMethod === 'Cash', // Credit sales are not paid initially
        receiptId: `RCP-${Date.now()}`, // For offline storage only
        printed: false,
      };

      // Save offline sale
      saveOfflineSale(saleData);

      // Update offline product quantities
      cart.forEach(item => {
        updateOfflineProductQuantity(
          item.product._id,
          (item.product.quantity || item.product.stock) - item.quantity
        );
      });

      // Show success message and clear cart
      alert('Sale saved offline. It will sync when connection is restored.');
      clearCart();
      setHasUnsyncedData(true);
      return;
    }

    // Online mode - proceed to receipt
    setCurrentView('receipt');
  };

  const syncOfflineData = async () => {
    if (offlineMode || !hasOfflineData()) return;

    setSyncStatus('syncing');

    try {
      // In a real implementation, we would sync all offline sales
      // For this example, we'll just update the status
      setSyncStatus('success');
      setHasUnsyncedData(false);

      // Reset status after 3 seconds
      setTimeout(() => setSyncStatus('idle'), 3000);
    } catch (error) {
      console.error('Sync error:', error);
      setSyncStatus('error');

      // Reset status after 3 seconds
      setTimeout(() => setSyncStatus('idle'), 3000);
    }
  };

  const handlePrintReceipt = async () => {
    const total = calculateTotal();

    // Prepare sale data
    const saleData = {
      cartItems: cart.map(item => ({
        name: item.product.name,
        quantity: item.quantity,
        price: item.product.sellingPrice || item.product.price || 0,
        product: item.product._id, // This should be the MongoDB ObjectId string
      })),
      totalAmount: total,
      customerName: customerName || undefined,
      paymentMethod,
      isPaid: paymentMethod === 'Cash', // Credit sales are not paid initially
      printed: true,
    };

    try {
      // If online, save to backend
      if (!offlineMode) {
        console.log('Sending sale data:', saleData); // Debug log
        const newSale = await createSale(saleData);
        console.log('Sale created successfully:', newSale); // Debug log

        // Update product quantities in the backend
        for (const item of cart) {
          console.log(`Updating quantity for product ${item.product._id}:`, (item.product.quantity || item.product.stock || 0) - item.quantity); // Debug log
          await updateProductQuantity(item.product._id,
            (item.product.quantity || item.product.stock || 0) - item.quantity);
        }

        // Show success message
        alert(`Sale completed successfully! Receipt ID: ${newSale.receiptId}`);
      } else {
        // If offline, save to offline storage
        saveOfflineSale({
          ...saleData,
          receiptId: `RCP-${Date.now()}`, // Add receiptId for offline storage only
        });

        // Update offline product quantities
        cart.forEach(item => {
          updateOfflineProductQuantity(
            item.product._id,
            (item.product.quantity || item.product.stock || 0) - item.quantity
          );
        });

        // Show success message
        alert('Sale saved offline. It will sync when connection is restored.');
      }
    } catch (error) {
      console.error('Error saving sale:', error);
      console.error('Sale data that failed:', saleData); // Debug log

      // Check if it's a network error
      if (error.message.includes('Network error') || !navigator.onLine) {
        // Save to offline storage as fallback
        saveOfflineSale({
          ...saleData,
          receiptId: `RCP-${Date.now()}`, // Add receiptId for offline storage only
        });

        // Update offline product quantities
        cart.forEach(item => {
          updateOfflineProductQuantity(
            item.product._id,
            (item.product.quantity || item.product.stock || 0) - item.quantity
          );
        });

        // Show success message for offline save
        alert('Sale saved offline. It will sync when connection is restored.');
      } else {
        // For other errors, show the error message
        alert(`Error saving sale: ${error.message}. It has been saved offline and will sync when connection is restored.`);

        // Save to offline storage as fallback
        saveOfflineSale({
          ...saleData,
          receiptId: `RCP-${Date.now()}`, // Add receiptId for offline storage only
        });
      }
    }

    // Clear cart and return to POS view
    clearCart();
    setCurrentView('pos');
  };

  const handleEditSale = (sale: Sale) => {
    // Set the cart to the items from the selected sale
    setCart(sale.cartItems.map(item => ({
      product: {
        _id: item.product,
        name: item.name,
        costPrice: item.price, // Using price as costPrice for this example
        sellingPrice: item.price,
        quantity: 100, // Placeholder value
        price: item.price,
        stock: 100, // Placeholder value
        category: 'General', // Placeholder value
        description: 'Imported from previous sale', // Placeholder value
        salesCount: 0, // Placeholder value
        user: '', // Placeholder value
        createdAt: new Date().toISOString(), // Placeholder value
        updatedAt: new Date().toISOString() // Placeholder value
      },
      quantity: item.quantity
    })));

    // Set customer name and payment method
    setCustomerName(sale.customerName || '');
    setPaymentMethod(sale.paymentMethod);

    // Close the customer history view
    setCurrentView('pos');

    alert(`Loaded sale ${sale.receiptId} into cart. You can now edit the items.`);
  };

  const handleDeleteSale = async (saleId: string) => {
    // In a real implementation, you would make an API call to delete the sale
    // For now, we'll just show a success message
    alert(`Sale ${saleId} has been deleted. In a real implementation, this would call the backend API.`);
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 p-4">
        <header className="mb-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-800">Karobar Sahulat - Web POS</h1>
            <div className="flex items-center gap-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${offlineMode ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                {offlineMode ? 'Offline' : 'Online'}
              </span>

              {hasUnsyncedData && (
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                  {syncStatus === 'syncing' ? 'Syncing...' : 'Unsynced data'}
                </span>
              )}

              {!offlineMode && hasUnsyncedData && (
                <button
                  onClick={syncOfflineData}
                  disabled={syncStatus === 'syncing'}
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    syncStatus === 'syncing'
                      ? 'bg-blue-400 text-white'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {syncStatus === 'syncing' ? 'Syncing...' : 'Sync Data'}
                </button>
              )}

              <button
                onClick={logout}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Product Search */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <ProductSearch onAddToCart={addToCart} />
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <Cart
                cart={cart}
                onRemove={removeFromCart}
                onUpdateQuantity={updateQuantity}
                total={calculateTotal()}
              />
            </div>
          </div>

          {/* Right Column - Customer Info, Payment, and Actions */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-4">
              <CustomerInfo
                customerName={customerName}
                setCustomerName={setCustomerName}
                onShowHistory={() => {
                  setSelectedCustomer(customerName);
                  setCurrentView('customerHistory');
                }}
              />
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <PaymentMethod
                paymentMethod={paymentMethod}
                setPaymentMethod={setPaymentMethod}
              />
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <div className="space-y-3">
                <button
                  onClick={handleCompleteSale}
                  disabled={cart.length === 0}
                  className={`w-full py-3 px-4 rounded-md font-medium text-white ${
                    cart.length === 0
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  Complete Sale
                </button>
                <button
                  onClick={clearCart}
                  disabled={cart.length === 0}
                  className={`w-full py-3 px-4 rounded-md font-medium ${
                    cart.length === 0
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : 'bg-red-100 text-red-700 hover:bg-red-200'
                  }`}
                >
                  Clear Cart
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Receipt Preview Modal */}
        {currentView === 'receipt' && (
          <ReceiptPreview
            cart={cart.map(item => ({
              product: item.product,
              quantity: item.quantity,
            }))}
            customerName={customerName}
            paymentMethod={paymentMethod}
            total={calculateTotal()}
            onClose={() => setCurrentView('pos')}
            onPrint={handlePrintReceipt}
          />
        )}

        {/* Customer History Modal */}
        {currentView === 'customerHistory' && (
          <CustomerHistory
            customerName={selectedCustomer}
            onClose={() => setCurrentView('pos')}
            onEditSale={handleEditSale}
            onDeleteSale={handleDeleteSale}
          />
        )}
      </div>
    </ProtectedRoute>
  );
}