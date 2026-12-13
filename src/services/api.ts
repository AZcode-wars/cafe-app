interface FetchDataProps {
  endpoint: string;
  options?: RequestInit;
  skipAuthRedirect?: boolean;
}
const fetchData = async <T>({
  endpoint,
  options,
  skipAuthRedirect = false,
}: FetchDataProps): Promise<T> => {
  const BASE_URL = "https://wpu-cafe.vercel.app/api";
  const token = localStorage.getItem("auth");
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(options?.body && { "Content-Type": "application/json" }),
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    if (response.status === 401 && !skipAuthRedirect) {
      localStorage.removeItem("auth");
      window.location.href = "/login";
    }
    throw new Error(
      errorData?.error ||
        errorData?.message ||
        `HTTP Error! status: ${response.status}`,
    );
  }
  return response.json();
};

export default fetchData;
