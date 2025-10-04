import axiosInstance from "../axiosInstance";

const addServiceToCart = async (payload) => {
  const { data } = await axiosInstance.post("/cart/service", payload);
  return data;
};

const getServiceCart = async () => {
  const { data } = await axiosInstance.get("/cart/service");
  return data;
};

const updateServiceCartQuantity = async (payload) => {
  const { data } = await axiosInstance.put("/cart/service", payload);
  return data;
};

const removeServiceFromCart = async (payload) => {
  const { data } = await axiosInstance.delete(`/cart/service/${payload}` );
  return data;
};

export { addServiceToCart, getServiceCart, removeServiceFromCart, updateServiceCartQuantity };
