// // import axios from "axios";

// // const BASE_URL = "https://love-link-1755966442032.azurewebsites.net";

// // export const getCsrfTokenFromCookie = () => {
// //   const name = "XSRF-TOKEN";
// //   const value = `; ${document.cookie}`;
// //   const parts = value.split(`; ${name}=`);
// //   if (parts.length === 2) {
// //     return decodeURIComponent(parts.pop().split(';').shift());
// //   }
// //   return null;
// // };

// // export const fetchCsrfToken = async () => {
// //   try {
// //     const response = await axios.get(`${BASE_URL}/csrf-token`, {
// //       withCredentials: true
// //     });

    
// //     const token = response.data?.token || getCsrfTokenFromCookie();
// //     return token;
    
// //   } catch (error) {
// //     console.error('Failed to fetch CSRF token:', error);
// //     return null;
// //   }
// // };

// // export const ensureCsrfToken = async () => {
// //   let token = getCsrfTokenFromCookie();
// //   if (!token) {
// //     token = await fetchCsrfToken();
// //   }
// //   return token;
// // };



// import axios from "axios";

// const BASE_URL = "https://love-link-1755966442032.azurewebsites.net";

// export const getCsrfTokenFromCookie = () => {
//   const name = "XSRF-TOKEN";
//   const value = `; ${document.cookie}`;
//   const parts = value.split(`; ${name}=`);
//   if (parts.length === 2) {
//     return decodeURIComponent(parts.pop().split(';').shift());
//   }
//   return null;
// };

// export const fetchCsrfToken = async () => {
//   try {
//     const response = await axios.get(`${BASE_URL}/csrf-token`, {
//       withCredentials: true
//     });
    
//     const token = response.data?.token || getCsrfTokenFromCookie();
    
//     if (token) {
//       console.log('CSRF token fetched:', token);
//     }
    
//     return token;
    
//   } catch (error) {
//     console.error('Failed to fetch CSRF token:', error);
//     return null;
//   }
// };

// export const ensureCsrfToken = async () => {
//   let token = getCsrfTokenFromCookie();
//   if (!token) {
//     token = await fetchCsrfToken();
//   }
//   return token;
// };
