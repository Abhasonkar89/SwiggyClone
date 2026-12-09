import { useEffect, useState } from "react";
import SearchedRestaurentCard from "./SearchedRestaurentCard";
import SearchSuggestion from "./SearchSuggestion";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AiOutlineSearch, AiOutlineLeft } from "react-icons/ai";
import { MdOutlineClear } from "react-icons/md";


const Search = () => {
    const [searchText, setSearchText] = useState("");
    const [foods, setFood] = useState([]);
    const [suggestions, setSuggestions] = useState([]);
    const [searchByRes, setSearchByRes] = useState(null);
    const [isDish, setIsDish] = useState("");

    const navigate = useNavigate();
    const [searchParam] = useSearchParams();
    const searchName = searchParam.get("query");

    const handleClick = (name, type) => {
        setSearchText(name);
        setIsDish(type);
    };

    const resetSearch = () => {
        setSearchText("");
        setSearchByRes(null);
        setIsDish("");
    };

    // Popular cuisines
    useEffect(() => {
        getSearchItemFoods();
    }, []);

    const getSearchItemFoods = async () => {
        try {
            const data = await fetch("https://www.corsproxy.net/?u=https://www.swiggy.com/dapi/landing/PRE_SEARCH?lat=28.7040592&lng=77.10249019999999");
            const json = await data.json();
            const grid = json?.data?.cards?.find((c) => c?.card?.card?.imageGridCards);
            setFood(grid?.card?.card?.imageGridCards?.info || []);
        } catch (error) {
            console.error("Could not load cuisines:", error);
        }
    };

    // Suggestions (debounced)
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchText.length >= 2) {
                getSearchSuggestions();
            } else {
                setSuggestions([]);
                navigate("/search");
            }
        }, 1000);
        return () => clearTimeout(timer);
    }, [searchText]);

    const getSearchSuggestions = async () => {
        try {
            const data = await fetch(`https://www.corsproxy.net/?u=https://www.swiggy.com/dapi/restaurants/search/suggest?lat=28.7040592&lng=77.10249019999999&str=${searchText}&trackingId=undefined&includeIMItem=true`);
            const json = await data.json();
            setSuggestions(json?.data?.suggestions || []);
        } catch (error) {
            console.error("Could not load suggestions:", error);
            setSuggestions([]);
        }
    };

    // Search results
    useEffect(() => {
        if (searchName && searchText.length > 1) {
            getSearchByRes();
        }
    }, [searchName, isDish]);

    const getSearchByRes = async () => {
        setSearchByRes(null);
        try {
            const data = await fetch(`https://www.corsproxy.net/?u=https://www.swiggy.com/dapi/restaurants/search/v3?lat=28.7040592&lng=77.10249019999999&str=${searchName}&trackingId=undefined&submitAction=SUGGESTION&queryUniqueId=ade3c3ed-8093-34f4-7c5d-8fe2199ec5d6&metaData=%7B%22type%22%3A%22DISH%22%2C%22data%22%3A%7B%22vegIdentifier%22%3A%22NA%22%2C%22cloudinaryId%22%3A%22Autosuggest%2FTop%2520200%2520queries%2FPizza.png%22%2C%22dishFamilyId%22%3A%22846647%22%2C%22dishFamilyIds%22%3A%5B%22846647%22%5D%7D%2C%22businessCategory%22%3A%22SWIGGY_FOOD%22%2C%22displayLabel%22%3A%22Dish%22%7D`);
            const json = await data.json();
            const groupMap = json?.data?.cards?.find((c) => c?.groupedCard)?.groupedCard?.cardGroupMap;
            const result = isDish === "RESTAURANT" ? groupMap?.RESTAURANT : groupMap?.DISH;
            setSearchByRes(result || null);
        } catch (error) {
            console.error("Search failed:", error);
        }
    };

    const getNameFromPopularCusines = (entityId) => {
        setSearchText(entityId.slice(entityId.indexOf("=") + 1));
    };

    const foodItems = foods.slice(0, 11);
    const resultCards = searchByRes?.cards || [];
    const topRestaurant = resultCards[0]?.card?.card?.info;
    const moreRestaurants =
        resultCards.find((c) => c?.card?.card?.restaurants)?.card?.card?.restaurants || [];

    // Dish results, without duplicate restaurants
    const dishRestaurants = resultCards
        .map((c) => c?.card?.card?.restaurant?.info)
        .filter((info, index, self) => info?.id && index === self.findIndex((i) => i?.id === info.id));

    return (
        <div className="w-full mt-[50px]">
            <div className="sticky top-20 left-0 pb-2 pt-12 bg-white z-2">
                <div className="w-[70%] mx-auto border-2 border-black sm:w-3/4 h-12 xl:w-[860px]">
                    <form onSubmit={(e) => e.preventDefault()}>
                        <div className="flex justify-center items-center w-full h-12">
                            {isDish && searchText && (
                                <Link to="/search" className="pl-2" onClick={resetSearch}>
                                    <AiOutlineLeft size={25} />
                                </Link>
                            )}
                            <input
                                type="text"
                                className="w-full border-none outline-none font-medium px-4 leading-relaxed"
                                placeholder="Search for restaurants and food"
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                            />
                            {searchText === "" ? (
                                <button type="button" className="p-2 m-2">
                                    <AiOutlineSearch size={25} />
                                </button>
                            ) : (
                                <Link to="/search" className="p-2 m-2" onClick={resetSearch}>
                                    <MdOutlineClear size={25} />
                                </Link>
                            )}
                        </div>
                    </form>
                </div>
            </div>

            <div className="w-10/12 mx-auto">
                {searchText === "" && (
                    <div className="w-[70%] mx-auto mt-6">
                        <h1 className="font-extrabold pl-4 text-[1.43rem] text-[#3d4152]">Popular Cuisines</h1>
                        <div className="grid grid-cols-6 md:flex mt-2 pt-3 pr-4 pl-2 pb-6">
                            {foodItems.map((foodItem) => (
                                <div
                                    key={foodItem.id}
                                    className="pr-2 cursor-pointer"
                                    onClick={() => getNameFromPopularCusines(foodItem.entityId)}
                                >
                                    <img
                                        src={`https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_288,h_360/${foodItem.imageId}`}
                                        className="border-none"
                                        alt={`Cuisine ${foodItem.id}`}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {searchText !== "" && searchName !== searchText && (
                    <ul className="w-[70%] mx-auto mt-6">
                        {suggestions.map((suggestion, index) => (
                            <li key={index}>
                                <Link
                                    onClick={() => handleClick(suggestion.text, suggestion.type)}
                                    to={"/search?query=" + encodeURIComponent(suggestion.text)}
                                >
                                    <SearchSuggestion {...suggestion} />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {searchName && searchText && (
                <div className="mx-8 sm:mx-20 md:mx-28 lg:mx-44 xl:mx-60 pt-3 pl-2">
                    <div className="flex gap-2 text-sm font-medium mb-1">
                        <h1 className={isDish === "RESTAURANT" ? "bg-black text-white py-2 px-4 rounded-3xl" : "p-2 border rounded-3xl"}>Restaurants</h1>
                        <h1 className={isDish === "DISH" ? "bg-black text-white py-2 px-4 rounded-3xl" : "p-2 border rounded-3xl"}>Dishes</h1>
                    </div>

                    <div className="bg-gray-100 py-4 px-2 md:px-4 z-2">
                        {isDish === "RESTAURANT" ? (
                            <div>
                                <div className="w-full md:w-1/2">
                                    {topRestaurant && (
                                        <Link to={"/restraunt/" + topRestaurant.id}>
                                            <SearchedRestaurentCard data={topRestaurant} />
                                        </Link>
                                    )}
                                </div>
                                <h1 className="font-bold text-lg mt-8">More Restaurants</h1>
                                <div className="grid grid-cols-1 md:grid-cols-2 pt-4">
                                    {moreRestaurants.map((res) => (
                                        <Link className="md:pr-2 pb-2" key={res.info.id} to={"/restraunt/" + res.info.id}>
                                            <SearchedRestaurentCard data={res.info} />
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 pt-4">
                                {dishRestaurants.map((info) => (
                                    <Link className="pr-2 pb-2" key={info.id} to={"/restraunt/" + info.id}>
                                        <SearchedRestaurentCard data={info} />
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Search;