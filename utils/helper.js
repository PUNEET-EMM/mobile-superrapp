import { jwtDecode } from 'jwt-decode';

import { getToken } from "./getToken";
export { getToken };


export const decodeUserLevel = async () => {
    const t = await getToken();
  try {
    console.log("Decoding user level...");
    const token =  await getToken();
    console.log("Token in decodeUserLevel:", token);
    if (!token) return null;
    const decoded = jwtDecode(token);
    console.log("Decoded Token:", decoded);
    return decoded?.level || null;
  } catch {
    return null;
  }
};

export const calculateCartTotal = (cartItems, serviceItems) => {
  let cartTotal = 0;

  cartItems.forEach((item) => {
    const price = item.price
      ? parseFloat(item.price)
      : item.sellingPrice
        ? parseFloat(item.sellingPrice)
        : 0;
    const gstTotal = item.gstTotal ? parseFloat(item.gstTotal) : 0;
    cartTotal += price * (item.qty || item.quantity || 1) + gstTotal;
  });

  serviceItems.forEach((service) => {
    let servicePrice = 0;
    if (service.totalPrice) servicePrice = parseFloat(service.totalPrice);
    else if (service.visitCharge) servicePrice = parseFloat(service.visitCharge);
    else if (service.price) servicePrice = parseFloat(service.price);
    const gstTotal = service.gstTotal ? parseFloat(service.gstTotal) : 0;
    cartTotal += servicePrice + gstTotal;
  });

  return cartTotal;
};

export const validateCartItemsForCheckout = (cartItems, categories = []) => {

  if (cartItems.length === 0) return { isValid: true, invalidCategories: [] };

  const categoryTotalMap = new Map();
  const categoryNameMap = new Map();

  // Create a map of categoryId to category name
  categories.forEach(category => {
    categoryNameMap.set(category.uniqueId, category.name);
  });

  for (const item of cartItems) {
    if (!item.categoryId) return { isValid: false, invalidCategories: ['Unknown Category'] };

    const itemPrice = parseFloat(item.price || item.sellingPrice || 0);
    const quantity = item.qty || 1;
    const totalItemPrice = itemPrice * quantity;

    if (categoryTotalMap.has(item.categoryId)) {
      categoryTotalMap.set(item.categoryId, (categoryTotalMap.get(item.categoryId) || 0) + totalItemPrice);
    } else {
      categoryTotalMap.set(item.categoryId, totalItemPrice);
    }
  }

  const invalidCategories = [];
  for (const [categoryId, totalPrice] of categoryTotalMap) {
    if (totalPrice < 4000) {
      const categoryName = categoryNameMap.get(categoryId) || `Category ID: ${categoryId}`;
      invalidCategories.push({
        id: categoryId,
        name: categoryName,
        currentTotal: totalPrice,
        required: 4000,
        shortfall: 4000 - totalPrice
      });
    }
  }

  return {
    isValid: invalidCategories.length === 0,
    invalidCategories
  };
};


export const getCheckoutButtonStyle = (cartItems, serviceItems, creditsAvailable, isValidCart) => {
  const cartTotal = calculateCartTotal(cartItems, serviceItems);
  const enabled = cartTotal <= creditsAvailable && isValidCart;

  return {
    background: enabled
      ? 'linear-gradient(90deg, #6CB2DA 46.63%, #395F74 100%)'
      : 'linear-gradient(90deg, #ccc 46.63%, #999 100%)',
    cursor: enabled ? 'pointer' : 'not-allowed',
    opacity: enabled ? 1 : 0.6,
    boxShadow: '0px 4px 8px rgba(0, 123, 255, 0.2)',
  };
};