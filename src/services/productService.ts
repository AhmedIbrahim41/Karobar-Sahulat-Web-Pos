// productService.ts - Service for product-related API operations
import api from './apiService';
import { Product } from '@/types';

export const getAllProducts = async (): Promise<Product[]> => {
  try {
    const response = await api.get('/products');
    // Map the response to ensure consistent field names for the Web POS
    return response.data.map(product => ({
      ...product,
      sellingPrice: product.sellingPrice || product.price,
      quantity: product.quantity || product.stock,
      price: product.price || product.sellingPrice,
      stock: product.stock || product.quantity,
    }));
  } catch (error) {
    console.error('Error fetching products:', error);
    // Check if it's a network error (offline)
    if (!navigator.onLine || error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      throw new Error('Network error - unable to fetch products');
    }
    throw error;
  }
};

export const getProductById = async (id: string): Promise<Product> => {
  try {
    const response = await api.get(`/products/${id}`);
    // Map the response to ensure consistent field names for the Web POS
    const product = response.data;
    return {
      ...product,
      sellingPrice: product.sellingPrice || product.price,
      quantity: product.quantity || product.stock,
      price: product.price || product.sellingPrice,
      stock: product.stock || product.quantity,
    };
  } catch (error) {
    console.error('Error fetching product:', error);
    // Check if it's a network error (offline)
    if (!navigator.onLine || error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      throw new Error('Network error - unable to fetch product');
    }
    throw error;
  }
};

export const searchProducts = async (query: string): Promise<Product[]> => {
  try {
    const response = await api.get(`/products/search?q=${encodeURIComponent(query)}`);
    // Map the response to ensure consistent field names for the Web POS
    return response.data.map(product => ({
      ...product,
      sellingPrice: product.sellingPrice || product.price,
      quantity: product.quantity || product.stock,
      price: product.price || product.sellingPrice,
      stock: product.stock || product.quantity,
    }));
  } catch (error) {
    console.error('Error searching products:', error);
    // Check if it's a network error (offline)
    if (!navigator.onLine || error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      throw new Error('Network error - unable to search products');
    }
    throw error;
  }
};

export const updateProductQuantity = async (id: string, quantity: number): Promise<Product> => {
  try {
    console.log(`Updating product ${id} quantity to ${quantity}`); // Debug log
    const response = await api.patch(`/products/${id}/quantity`, { quantity });
    console.log('Product quantity update response:', response); // Debug log
    // Map the response to ensure consistent field names for the Web POS
    const product = response.data;
    return {
      ...product,
      sellingPrice: product.sellingPrice || product.price,
      quantity: product.quantity || product.stock,
      price: product.price || product.sellingPrice,
      stock: product.stock || product.quantity,
    };
  } catch (error) {
    console.error('Error updating product quantity:', error);
    console.error(`Failed to update product ${id} quantity to ${quantity}`); // Debug log

    // Check if it's a network error (offline)
    if (!navigator.onLine || error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      throw new Error('Network error - unable to update product quantity');
    }
    throw error;
  }
};