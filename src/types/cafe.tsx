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
export interface Cart {
  menu: MenuItem;
  email: string;
  name: string;
}
export interface Order {
  id: string;
  customer_name: string;
  table_number: number;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  total: number;
  created_at: string;
}
