import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import Login from "./component/pages";
import { RouterProvider } from "react-router-dom";
import { router } from "./routes";
const queryClient = new QueryClient();

function App() {
  return (
    <>
      <QueryClientProvider client={queryClient}>
        {/* <Login /> */}
        <RouterProvider router={router} />
      </QueryClientProvider>
    </>
  );
}

export default App;
