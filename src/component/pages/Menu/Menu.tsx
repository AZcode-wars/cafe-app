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
    <>
      <h1 className="text-5xl text-center mt-10 mb-10">Menu Page</h1>
      <div
        className={`grid grid-cols-4 gap-4 justify-items-center ${data?.data[0].is_available === false ? "opacity-50 grayscale pointer-events-none" : ""}`}
      >
        {isLoading ? "Loading..." : ""}
        {isError === false ? (
          data?.data.map((item) => (
            <div key={item.id} className="bg-green-700 p-7 rounded-lg">
              <img
                width={"200px"}
                src={item.image_url}
                alt={item.name}
                className="w-50 h-60 aspect-3/4 object-cover rounded-lg"
              />
              <p>{item.name}</p>
              <p>{item.price}K IDR</p>
            </div>
          ))
        ) : (
          <p>Error Fetching Data</p>
        )}
      </div>
    </>
  );
};

export default Menu;
