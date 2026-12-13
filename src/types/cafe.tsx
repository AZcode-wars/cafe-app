export interface User {
  id: string;
  email: string;
  name: string;
}
export interface MenuItem {
  data: {
    id: string;
    name: string;
    description: string;
    price: number;
    image_url: string;
    category: string;
    is_available: boolean;
    created_at: string;
  }[];

  metadata: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

export interface MenuDetailResponse {
  menuItem: {
    category: string;
    created_at: string;
    description: string;
    id: string;
    image_url: string;
    is_available: boolean;
    name: string;
    price: number;
  };
  reviews: {
    items: {
      id: string;
      reviewer_name: string;
      rating: number;
      comment: string;
      created_at: string;
    }[];
    total: number;
    averageRating: number;
  };
}
export interface LoginResponse {
  token: string;
  user: User;
}

export interface CartItem {
  menuItemId: string;
  quantity: number;
  notes: string;
}

export interface Order {
  id: string;
  customer_name: string;
  table_number: number;
  cart: CartItem[];
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "CANCELLED" | string;
  total: number;
  created_at: string;
  updated_at: string;
}

export interface OrderResponses {
  data: Order[];
  metadata: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

export interface createOrder {
  customer_name: string;
  table_number: number;
  cart: CartItem[];
}
