import axios from "axios";

const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export const api = axios.create({
    baseURL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            const message =
                error.response?.data?.message ??
                "Session expiree, veuillez vous reconnecter.";
            const authError = new Error(message);
            authError.name = "UnauthorizedError";
            return Promise.reject(authError);
        }

        const fallbackMessage =
            typeof error.response?.data === "string"
                ? error.response.data
                : error.message ?? "Une erreur est survenue";

        return Promise.reject(new Error(fallbackMessage));
    }
);
