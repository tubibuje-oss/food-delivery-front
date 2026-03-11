import { apiUrl } from "@/lib/api-url";

export const signUpApi = {
  sendEmail: async ({ email }) => {
    return fetch(apiUrl("/auth/check-email"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
  },

  finishSignup: async ({ email, password }) => {
    return fetch(apiUrl("/auth/sign-up"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  },
};

export const orderApi = {
  createOrder: async ({ user, foodOrderItems, totalPrice, address }) => {
    const res = await fetch(apiUrl("/orders"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user, foodOrderItems, totalPrice, address }),
    });
    
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Захиалга үүсгэхэд алдаа гарлаа");
    }
    
    return res.json();
  },

  getOrders: async (userId = null) => {
    const url = userId 
      ? apiUrl(`/orders?userId=${userId}`)
      : apiUrl("/orders");
    
    const res = await fetch(url);
    
    if (!res.ok) {
      throw new Error("Захиалга авахад алдаа гарлаа");
    }
    
    const data = await res.json();
    return data.data || data;
  },

  getOrderById: async (orderId) => {
    const res = await fetch(apiUrl(`/orders/${orderId}`));
    
    if (!res.ok) {
      throw new Error("Захиалга олдсонгүй");
    }
    
    const data = await res.json();
    return data.data;
  },
};
