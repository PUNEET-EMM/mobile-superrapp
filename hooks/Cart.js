// hooks/useCart.js
import { useAtom } from 'jotai';
import { cartAtom } from '../store/atom/cartAtom';

export const useCart = () => {
  const [cart, setCart] = useAtom(cartAtom);

  // Helper function to calculate totals
  const calculateTotals = (quantity, superPrice, gstPercentage) => {
    const sellingPrice = parseFloat(superPrice.replace('₹', ''));
    const subTotal = quantity * sellingPrice;
    const gstTotal = (subTotal * gstPercentage) / 100;
    const totalPrice = subTotal + gstTotal;

    return {
      sellingPrice,
      subTotal: parseFloat(subTotal.toFixed(2)),
      gstTotal: parseFloat(gstTotal.toFixed(2)),
      totalPrice: parseFloat(totalPrice.toFixed(2)),
    };
  };

  // Find item in cart by variantId and productId
  const findItemInCart = (variantId, productId) => {
    return cart.items.find(
      item => item.variantId === variantId && item.productId === productId
    );
  };

  // Add item to cart
  const addToCart = payload => {
    const {
      productId,
      variantId,
      name,
      superPrice,
      moq,
      image,
      subcategory,
      category,
      gstPercentage,
    } = payload;

    const existingItem = findItemInCart(variantId, productId);

    if (existingItem) {
      // Item exists, increase quantity by MOQ
      const newQuantity = existingItem.quantity + moq;
      const totals = calculateTotals(newQuantity, superPrice, gstPercentage);

      setCart({
        ...cart,
        items: cart.items.map(item =>
          item.variantId === variantId && item.productId === productId
            ? { ...item, quantity: newQuantity, ...totals }
            : item
        ),
      });
    } else {
      // Item doesn't exist, add new item
      const totals = calculateTotals(moq, superPrice, gstPercentage);

      const newItem = {
        name,
        image,
        categoryId: category,
        subCategoryId: subcategory,
        gst: gstPercentage,
        quantity: moq,
        productId,
        variantId,
        moq,
        ...totals,
      };

      setCart({
        ...cart,
        items: [...cart.items, newItem],
      });
    }
  };

  // Increase quantity by 1
  const increaseQuantity = (variantId, productId, superPrice, gstPercentage) => {
    const existingItem = findItemInCart(variantId, productId);
    if (!existingItem) return;

    const newQuantity = existingItem.quantity + 1;
    const totals = calculateTotals(newQuantity, superPrice, gstPercentage);

    setCart({
      ...cart,
      items: cart.items.map(item =>
        item.variantId === variantId && item.productId === productId
          ? { ...item, quantity: newQuantity, ...totals }
          : item
      ),
    });
  };

  // Decrease quantity by 1 or remove if below MOQ
  const decreaseQuantity = (variantId, productId, superPrice, gstPercentage) => {
    const existingItem = findItemInCart(variantId, productId);
    if (!existingItem) return;

    const newQuantity = existingItem.quantity - 1;
    const itemMoq = existingItem.moq || 1;

    if (newQuantity < itemMoq) {
      setCart({
        ...cart,
        items: cart.items.filter(
          item => !(item.variantId === variantId && item.productId === productId)
        ),
      });
    } else {
      const totals = calculateTotals(newQuantity, superPrice, gstPercentage);
      setCart({
        ...cart,
        items: cart.items.map(item =>
          item.variantId === variantId && item.productId === productId
            ? { ...item, quantity: newQuantity, ...totals }
            : item
        ),
      });
    }
  };

  // Remove item completely
  const removeFromCart = (variantId, productId) => {
    setCart({
      ...cart,
      items: cart.items.filter(
        item => !(item.variantId === variantId && item.productId === productId)
      ),
    });
  };

  // Clear cart
  const clearCart = () => setCart({ items: [] });

  // Get cart total
  const getCartTotal = () => cart.items.reduce((total, item) => total + item.totalPrice, 0);

  // Get cart item count
  const getCartItemsCount = () => cart.items.reduce((total, item) => total + item.quantity, 0);

  // Get item quantity
  const getItemQuantity = (variantId, productId) => {
    const item = findItemInCart(variantId, productId);
    return item ? item.quantity : 0;
  };

  // Check if item exists
  const isItemInCart = (variantId, productId) => !!findItemInCart(variantId, productId);

  // Get item MOQ
  const getItemMoq = (variantId, productId) => {
    const item = findItemInCart(variantId, productId);
    return item ? item.moq : 1;
  };

  return {
    cart,
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    getCartTotal,
    getCartItemsCount,
    getItemQuantity,
    isItemInCart,
    findItemInCart,
    getItemMoq,
  };
};