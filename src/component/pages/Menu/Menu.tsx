import { useQuery } from "@tanstack/react-query";
import type { MenuItem } from "../../../types/cafe";

const Menu = () => {
  const getMenus = async () => {
    const response = await fetch("https://wpu-cafe.vercel.app/api/menu", {
      method: "GET",
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(`HTTP Error! status: ${response.status}`);
    }

    return result;
  };

  const { data, isLoading, isError } = useQuery<MenuItem>({
    queryKey: ["menus"],
    queryFn: getMenus,
  });
  console.log(data);

  return (
    <div>
      <h1>Menu Page</h1>
      {isLoading ? "Loading..." : ""}
      {isError === false ? (
        data?.data.map((item) => (
          <div key={item.id}>
            <img width={"200px"} src={item.image_url} alt={item.name} />
            <p>{item.name}</p>
            <p>{item.price}K IDR</p>
          </div>
        ))
      ) : (
        <p>Error Fetching Data</p>
      )}
    </div>
  );
};

export default Menu;
