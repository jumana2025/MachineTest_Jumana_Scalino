import axios from "axios";

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "https://mockapi.scalinotechnologies.com/api/v1",
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    },
    timeout: 20000,
});

// Check ResponseCode in the API payload instead of relying only on HTTP status codes.
apiClient.interceptors.response.use(
    (response) => {
        const body = response.data;
        if (body && typeof body === "object" && Object.hasOwn(body, "ResponseCode")) {
            if (Number(body.ResponseCode) !== 200) {
                return Promise.reject(new Error(body.Message || "The request could not be completed."));
            }
            return body.Response ?? body;
        }
        return body;
    },
    (error) => {
        const body = error.response?.data;
        const message =
            body?.Message ||
            body?.message ||
            (error.code === "ECONNABORTED" ? "The server took too long to respond." : null) ||
            (error.response ? `Request failed (${error.response.status}).` : null) ||
            "Unable to connect. Check your connection and try again.";
        return Promise.reject(new Error(message));
    }
);

export default apiClient;
