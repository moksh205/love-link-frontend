import axios from "axios";
import { toast } from "react-toastify";
import { isDemo, endDemo, demoAdapter } from "./demo";
// import { ensureCsrfToken, getCsrfTokenFromCookie } from "./csrf";

const BASE_URL = "https://love-link-1755966442032.azurewebsites.net/api";
// let accessToken = localStorage.getItem("accessToken") || null;

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // Important for sending cookies (refresh token)
});




// ADD THE REQUEST INTERCEPTOR HERE (new code)
// axiosInstance.interceptors.request.use(
//   async (config) => {
//     if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase())) {
//       let csrfToken = getCsrfTokenFromCookie();
//       if (!csrfToken) {
//         csrfToken = await ensureCsrfToken();
//       }
//       if (csrfToken) {
//         config.headers['X-XSRF-TOKEN'] = csrfToken;
//       }
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );



// axiosInstance.interceptors.request.use(
//   async (config) => {
//     if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase())) {
//       let csrfToken = getCsrfTokenFromCookie();
//       if (!csrfToken) {
//         csrfToken = await ensureCsrfToken();
//       }
//       if (csrfToken) {
//         // Use X-XSRF-TOKEN instead of X-CSRF-TOKEN for consistency with Spring's default
//         config.headers['X-XSRF-TOKEN'] = csrfToken;
//       }
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );



// Inject token into every request
// axiosInstance.interceptors.request.use(
//   (config) => {
//     if (accessToken) {
//       config.headers.Authorization = Bearer ${accessToken};
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// Auto-refresh logic
// axiosInstance.interceptors.response.use(
//   (response) => {
//     // Optional: Success toast for non-GETs
//     const method = response.config.method?.toLowerCase();
//     const url = response.config.url;

//     if (method !== "get") {
//       if (url.includes("/user-profiles") && method === "post") {
//         //toast.success("Profile created successfully!");
//       } else if (url.includes("/image") && method === "delete") {
//         //toast.success("Image deleted.");
//       } else {
//         //toast.success("Action completed successfully.");
//       }
//     }

//     return response;
//   },
//   async (error) => {
//     const originalRequest = error.config;

//     if (
//       error.response?.status === 403 &&
//       !originalRequest._retry &&
//       !originalRequest.url.includes("/login") &&
//       !originalRequest.url.includes("/verify-otp")
//     ) {
//       originalRequest._retry = true;

// //       try {
// //         const res = await axios.post(
// //           ${BASE_URL}/users/refresh,
// //           {},
// //           { withCredentials: true }
// //         );

// //         accessToken = res.data.accessToken;
// //         localStorage.setItem("accessToken", accessToken);
// //         originalRequest.headers.Authorization = Bearer ${accessToken};

// //         // //toast.info("Session refreshed. Retrying request...");
// //         return axiosInstance(originalRequest); // Retry original request
// //       } catch (err) {
// //         // console.error("Token refresh failed");
// //         // //toast.error("Session expired. Please login again.");
// //         // return;
// // //         clearAuth();
// // // window.location.href = "/auth";
// //         // clearAuth();  // optionally clear user
// //         return Promise.reject(err);
// //       }
//     }


// try {
//   await axios.post(${BASE_URL}/users/refresh, {}, { withCredentials: true });
//   return axiosInstance(originalRequest); // Retry original request
// } catch (err) {
//   return Promise.reject(err);
// }


//     // Global error toast
//     const status = error.response?.status;
//     const message =
//       error.response?.data?.message ||
//       error.response?.data ||
//       error.message ||
//       "Something went wrong.";
//       toast.error(message);

//     // if (status === 401) {
//     //   toast.error("Unauthorized. Please login.");
//     //   return;
//     // } else if (status === 404) {
//     //   toast.warn("Not found.");
//     //   return;
//     // } else if (status === 500) {
//     //   toast.error("Server error. Please try again later.");
//     //   return;
//     // } else {
//     //   toast.error(message);
//     //   return;
//     // }

//     if (status === 401) {
//   // toast.error("Unauthorized. Please login.");
// } else if (status === 404) {
//   // toast.warn("Not found.");
// } else if (status === 500) {
//   // toast.error("Server error. Please try again later.");
// } else {
//   // toast.error(message);
// }
// return Promise.reject(error); // ✅ Always reject so callers can catch


//     return Promise.reject(error);
//   }
// );

// Demo mode: answer every request locally with fake data
axiosInstance.interceptors.request.use((config) => {
  if (isDemo()) config.adapter = demoAdapter;
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => {
    const method = response.config.method?.toLowerCase();
    const url = response.config.url;

    if (method !== "get") {
      if (url.includes("/user-profiles") && method === "post") {
        // toast.success("Profile created successfully!");
      } else if (url.includes("/image") && method === "delete") {
        // toast.success("Image deleted.");
      } else {
        // toast.success("Action completed successfully.");
      }
    }

    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle CSRF token errors
    // if (error.response?.status === 403 && 
    //     error.response?.data?.message?.includes('CSRF')) {

    //   // Fetch new CSRF token and retry
    //   const newToken = await ensureCsrfToken();
    //   if (newToken && !originalRequest._csrfRetry) {
    //     originalRequest._csrfRetry = true;
    //     originalRequest.headers['X-XSRF-TOKEN'] = newToken;
    //     return axiosInstance(originalRequest);
    //   }
    // }

    // ✅ Only retry if not already retried and not from refresh/login/verify-otp
    const shouldRetry =
      (error.response?.status === 503 ||
        error.response?.status === 403) &&
      !originalRequest._retry &&
      !originalRequest.url.includes("/login") &&
      !originalRequest.url.includes("/verify-otp") &&
      !originalRequest.url.includes("/users/refresh");

//     if (
//   status === 403 &&
//   typeof error.response?.data === "string" &&
//   error.response.data.includes("User is banned")
// ) {
//   clearAuth();
//   window.location.href = "/banned";
//   return;
// }

// if (
//   status === 401 &&
//   typeof error.response?.data === "string" &&
//   ["Token invalid or expired", "Invalid refresh token", "No refresh token", "Missing token ID"]
//     .some(msg => error.response.data.includes(msg))
// ) {
//   clearAuth();
//   window.location.href = "/auth";
//   return;
// }

//     if (
//   error.response?.status === 401 &&
//   typeof error.response?.data === "string" &&
//   error.response.data.includes("Token invalid or expired")
// ) {
//   clearAuth();
//   window.location.href = "/auth";
//   return;
// }


    if (shouldRetry) {
      originalRequest._retry = true;

      try {
        // ✅ Use a separate axios instance to avoid interceptor loops
        await axios.post(`${BASE_URL}/users/refresh`, {}, { withCredentials: true });

        // ✅ Retry the original request
        return axiosInstance(originalRequest);
      } catch (error) {
        const status = error.response?.status;
        const message =
          error.response?.data?.message ||
          error.response?.data ||
          error.message ||
          "Something went wrong.";

        // console.log(message);

        // Detect banned user
        // console.log(message+"gbghhbvh");
        if (
          error.response?.status === 403 &&
          typeof error.response?.data === "string" &&
          error.response?.data.includes("User is banned")
        ) {
          window.location.href = "/banned";
          return; // prevent toast and further handling
        }

        // console.log(error.response?.status);
        // console.log(error.response?.data);

        if (
          error.response?.status === 503 &&
          typeof error.response?.data === "string" &&
          error.response?.data.includes("The service is temporarily unavailable due to maintenance.")
        ) {
          window.location.href = "/maintenance";
          return; // prevent toast and further handling
        }

        // if (
        //   error.response?.status === 401 &&
        //   typeof error.response?.data === "string" &&
        //   error.response?.data.includes("No refresh token", "Missing token ID", "Invalid refresh token", "Invalid or expired refresh token")
        // ) {
        //   window.location.href = "/auth";
        //   return; // prevent toast and further handling
        // }

        if (
          error.response?.status === 401 &&
          typeof error.response?.data === "string" &&
          ["No refresh token", "Missing token ID", "Invalid refresh token", "Invalid or expired refresh token"]
            .some(msg => error.response.data.includes(msg))
        ) {
          window.location.href = "/auth";
          return; // prevent toast and further handling
        }

        // ❌ Refresh failed — clear auth and redirect
        clearAuth();
        window.location.href = "/auth"; // Or your login page
        return Promise.reject(error);
      }
    }

    // Show a toast for the error
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      error.response?.data ||
      error.message ||
      "Something went wrong.";

    //       // Detect banned user
    //       console.log(message+"gbghhbvh");
    // if (
    //   error.response?.status === 403 &&
    //   typeof error.response?.data === "string" &&
    //   error.response?.data.includes("User is banned")
    // ) {
    //   window.location.href = "/banned";
    //   return; // prevent toast and further handling
    // }

    toast.error(message, { toastId: "auth-toast" });

    return Promise.reject(error);
  }
);



// // Set the access token in memory and localStorage
// export const setAccessToken = (token) => {
//   if (token && typeof token === "string") {
//     accessToken = token;
//     localStorage.setItem("accessToken", token);
//     console.log("[setAccessToken] Token saved to localStorage.");
//   } else {
//     console.warn("[setAccessToken] Invalid token:", token);
//   }
// };

// // Get access token from memory
// export const getAccessToken = () => accessToken;

// // Load access token from localStorage into memory (on app start)
// export const loadAccessTokenFromStorage = () => {
//   const token = localStorage.getItem("accessToken");
//   if (token && token !== "null") {
//     accessToken = token;
//     console.log("[loadAccessTokenFromStorage] Token restored from localStorage.");
//   } else {
//     console.warn("[loadAccessTokenFromStorage] No valid token in localStorage.");
//   }
// };

// Store user info object in localStorage
export const setUser = (user) => {
  if (user) {
    localStorage.setItem("user", JSON.stringify(user));
    // console.log("[setUser] User saved to localStorage.");
  }
};

// Get user info from localStorage
export const getUser = () => {
  const userStr = localStorage.getItem("user");
  return userStr ? JSON.parse(userStr) : null;
};

// Clear token and user info from memory and storage (e.g. on logout)
export const clearAuth = () => {
  endDemo();
  localStorage.removeItem("accessToken");
  localStorage.removeItem("user");
};

export const fetchProfile = async () => {
  try {
    const response = await axiosInstance.get(`/user-profiles/${getUser()}`, {
      // headers: {
      //   Authorization: Bearer ${getAccessToken()},
      // },
    });
    // If your backend stores interests as JSON string, parse here:
    let profileData = response.data;
    return profileData;
  } catch (error) {
    // console.error("Failed to fetch profile:", error);
  }
};


export const fetchUser = async () => {
  try {
    const response = await axiosInstance.get(`/users/${getUser()}`, {
      // headers: {
      //   Authorization: Bearer ${getAccessToken()},
      // },
    });
    // If your backend stores interests as JSON string, parse here:
    let profileData = response.data;
    return profileData;
  } catch (error) {
    // console.error("Failed to fetch profile:", error);
  }
};
export default axiosInstance;
