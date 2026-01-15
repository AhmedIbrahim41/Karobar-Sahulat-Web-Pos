'use client';

import { useState, useEffect } from 'react';
import { Product } from '@/types';
import { getAllProducts } from '@/services/productService';

interface ProductSearchProps {
  onAddToCart: (product: Product, quantity?: number) => void;
}

export default function ProductSearch({ onAddToCart }: ProductSearchProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const fetchedProducts = await getAllProducts();
        setProducts(fetchedProducts);
        setFilteredProducts(fetchedProducts);
      } catch (err: any) {
        console.error('Error fetching products:', err);
        // Check if it's a network error
        if (err.message.includes('Network error')) {
          setError('Offline mode: Using cached data. Please check your connection.');
        } else {
          setError('Failed to load products. Please check your connection and try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredProducts(products);
    } else {
      const filtered = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredProducts(filtered);
    }
  }, [searchTerm, products]);

  const handleAddToCart = (product: Product) => {
    if ((product.quantity || product.stock) > 0) {
      onAddToCart(product, 1);
      setSearchTerm('');
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Search Products</h2>
      <div className="mb-4">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search products by name or category..."
          className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {loading && <p className="text-gray-500 text-center py-4">Loading products...</p>}
      {error && <div className="text-red-500 mb-4">{error}</div>}

      <div className="max-h-96 overflow-y-auto">
        {filteredProducts.length > 0 ? (
          <ul className="space-y-2">
            {filteredProducts.map((product) => (
              <li
                key={product._id}
                className="flex justify-between items-center p-3 border-b border-gray-200 hover:bg-gray-50"
              >
                <div>
                  <h3 className="font-medium">{product.name}</h3>
                  <p className="text-sm text-gray-600">
                    Rs. {(product.sellingPrice || product.price || 0)} | Qty: {(product.quantity || product.stock || 0)}
                  </p>
                </div>
                <button
                  onClick={() => handleAddToCart(product)}
                  disabled={(product.quantity || product.stock || 0) <= 0}
                  className={`px-4 py-2 rounded-md text-white ${
                    (product.quantity || product.stock || 0) > 0
                      ? 'bg-blue-600 hover:bg-blue-700'
                      : 'bg-gray-400 cursor-not-allowed'
                  }`}
                >
                  {(product.quantity || product.stock || 0) > 0 ? 'Add to Cart' : 'Out of Stock'}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500 text-center py-4">No products found</p>
        )}
      </div>
    </div>
  );
}