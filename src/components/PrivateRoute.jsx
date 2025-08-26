// // components/PrivateRoute.jsx
// import { Navigate } from "react-router-dom";

// export default function PrivateRoute({ children }) {
//   const user = JSON.parse(localStorage.getItem("user"));

//   if (!user) return <Navigate to="/auth" />;

//   if (user.status === "banned") return <Navigate to="/banned" />;

//   return children;
// }
