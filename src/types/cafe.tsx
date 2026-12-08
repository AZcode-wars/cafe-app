export interface User {
  id: string;
  email: string;
  name: string;
}
export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
  created_at: string;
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
