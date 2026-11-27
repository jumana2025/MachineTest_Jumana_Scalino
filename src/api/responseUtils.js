export function asArray(value) {
    if (Array.isArray(value)) return value;
    if (!value || typeof value !== "object") return [];

    for (const key of [
        "Items",
        "Data",
        "List",
        "Result",
        "Records",
        "Rows",
        "Menus",
        "MenuList",
        "Categories",
        "MenuCategories",
        "Teams",
        "Testimonials",
        "OpeningHours",
        "Reservations",
        "ContactUs",
        "ContactMessages",
    ]) {
        if (Array.isArray(value[key])) return value[key];
    }

    for (const nested of Object.values(value)) {
        if (Array.isArray(nested)) return nested;
    }

    return [];
}

export function getId(record) {
    return record?.Id ?? record?.id ?? record?.ID;
}

export function readField(record, name, fallback = "") {
    if (!record || !name) return fallback;
    const camel = name[0].toLowerCase() + name.slice(1);
    const value = record[name] ?? record[camel];
    return value === undefined || value === null ? fallback : value;
}

export function apiAssetUrl(path) {
    if (!path) return "";
    if (/^(https?:|data:|blob:)/i.test(path)) return path;
    const baseUrl = import.meta.env.VITE_API_BASE_URL || "https://mockapi.scalinotechnologies.com/api/v1";
    try {
        return new URL(path, `${new URL(baseUrl).origin}/`).href;
    } catch {
        return path;
    }
}

export function resolveImageUrl(record, base64Field, ...pathFields) {
    const encoded = readField(record, base64Field, "");
    if (encoded) {
        return encoded.startsWith("data:") ? encoded : `data:image/jpeg;base64,${encoded}`;
    }
    for (const field of pathFields) {
        const path = readField(record, field, "");
        if (path) return apiAssetUrl(path);
    }
    return "";
}
