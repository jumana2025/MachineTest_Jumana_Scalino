import apiClient from "./apiClient";

const menuService = {
    getCategories: () => apiClient.get("/menu/getMenuCategories"),
    getCategoryById: (id) => apiClient.get("/menu/getMenuCategoryById", { params: { id } }),
    createCategory: (model) => apiClient.post("/menu/insertMenuCategory", model),
    updateCategory: (model) => apiClient.put("/menu/updateMenuCategory", model),
    deleteCategory: (id) => apiClient.delete(`/menu/deleteMenuCategory/${encodeURIComponent(id)}`),

    getMenus: () => apiClient.get("/menu/getMenus"),
    getMenuById: (id) => apiClient.get("/menu/getMenuById", { params: { id } }),
    createMenu: (model) => apiClient.post("/menu/insertMenu", model),
    updateMenu: (model) => apiClient.put("/menu/updateMenu", model),
    deleteMenu: (id) => apiClient.delete(`/menu/deleteMenu/${encodeURIComponent(id)}`),
};

export default menuService;
