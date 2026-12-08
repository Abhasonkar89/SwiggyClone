import { useEffect, useState } from "react";
import { MENU_API, MENU_MAPI } from "../../utils/constant";

const useRestrauntMenu = (resId) => {
    const [resMenu, setResMenu] = useState(null);

    useEffect(() => {
        fetchMenu();
    }, [resId]);

    const fetchMenu = async () => {
        setResMenu(null);
        try {
            const isMobile = window.innerWidth <= 768;
            const API = isMobile ? MENU_MAPI : MENU_API;
            const response = await fetch(API + resId);
            const text = await response.text();

            if (!response.ok || !text) {
                throw new Error(`Status ${response.status}, body length ${text.length}`);
            }

            setResMenu(JSON.parse(text));
        } catch (error) {
            console.error("Menu fetch failed:", error);
            setResMenu({ error: error.message });
        }
    };

    return resMenu;
};

export default useRestrauntMenu;
