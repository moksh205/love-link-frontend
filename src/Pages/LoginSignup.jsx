// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { FaGoogle } from "react-icons/fa";
// import { toast, ToastContainer, Bounce } from "react-toastify";
// import { motion } from "framer-motion";
// import "react-toastify/dist/ReactToastify.css";
// import Lottie from "lottie-react";
// import coupleAnimation from "../animations/couple.json";
// import Iridescence from "../components/Iridescence";
// import axiosInstance, { setUser } from "../utils/axios";
// import Banned from "./Banned";
// import Maintenance from "./Maintenance";
// import { Eye, EyeOff } from "lucide-react";


// export default function LoginSignup() {
//   const [resetOtp, setResetOtp] = useState("");
// const [resettingPassword, setResettingPassword] = useState(false);
 
//   const [isLogin, setIsLogin] = useState(true);
//   const [form, setForm] = useState({ name: "", email: "", password: "" });
//   const [otpPhase, setOtpPhase] = useState(false);
//   const [enteredOtp, setEnteredOtp] = useState("");
//   const [forgotMode, setForgotMode] = useState(false);
//   const [newPassword, setNewPassword] = useState("");
//   const [tempOtp, setTempOtp] = useState("");

//   const [isBanned, setIsBanned] = useState(false);
//     const [isMaintenance, setIsMaintenance] = useState(false);

// const [showPassword, setShowPassword] = useState(false);
// const [showNewPassword, setShowNewPassword] = useState(false);

//   const navigate = useNavigate();

//   const handleChange = (e) =>
//     setForm({ ...form, [e.target.name]: e.target.value });

//   const validatePassword = (pass) =>
//     /[A-Z]/.test(pass) && /[0-9]/.test(pass) && /[!@#$%^&*]/.test(pass);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const { name, email, password } = form;

//     if (!email || (!isLogin && (!password))) {
//       toast.error("Please fill all fields",{ toastId: "auth-toast" });
//       return;
//     }

//     // if (!email.endsWith("@mail.jiit.ac.in")) {
//     //   toast.error("Only JIIT mail allowed");
//     //   return;
//     // }

//     try {
//       if (forgotMode) {
//   if (!form.email) {
//     toast.error("Please enter your email.");
//     return;
//   }

//   // if (!form.email.endsWith("@mail.jiit.ac.in")) {
//   //   toast.error("Only JIIT email allowed.");
//   //   return;
//   // }

//   try {
//     const res = await axiosInstance.post("/users/forgot-password", { email: form.email });
    
//     // ✅ Only set this if API succeeded
//     setResettingPassword(true); // Show Reset Password Phase
//     toast.info("OTP sent to your email.");
//   } catch (error) {
//     // if (err.response?.status === 404) {
//     //   toast.error("User not found.");
//     // } else {
//     //   toast.error("Something went wrong.");
//     // }

//   const message =
//     error.response?.data?.message ||
//     (typeof error.response?.data === "string"
//       ? error.response.data
//       : null) ||
//     error.message ||
//     "Something went wrong.";

//   toast.error(message, { toastId: "auth-toast" });
// }
//   return;
// }


//       if (!isLogin) {
//         // Signup flow
//         if (!validatePassword(password)) {
//           toast.error("Password must have 1 capital, 1 symbol, 1 number",{ toastId: "auth-toast" });
//           return;
//         }

//         await axiosInstance.post("/users", {
//           name,
//           email,
//           password,
//         });

//         setOtpPhase(true);
//         setEnteredOtp("");
//         toast.info("OTP sent to your email");
//         return;
//       } else {
//         // Login flow
//         try {
//           const res = await axiosInstance.post("/users/login", { email, password });

//           // If we reach here, user is verified
//           // setAccessToken(res.data.accessToken);
//           setUser(res.data.user.id); // <---- save user info here
//           toast.success("Logged in!");
//           setTimeout(() => navigate("/browse"), 1000);
//         } catch (err) {
//           if (err.response?.status === 401) {
//   const message = err.response?.data;

//   if (message === "Account not verified") {
//     toast.info("Account not verified. OTP has been sent to your email.");
//     setOtpPhase(true);
//     setEnteredOtp("");
//     return;
//   }

//   if (message === "Incorrect password") {
//     toast.error("Incorrect password");
//     return;
//   }

//   toast.error(message || "Login failed", { toastId: "auth-toast" });
//   return;
// }
//  else if (err.response?.status === 403) {
//   console.log(123);
//             // User is not verified
//             // toast.info("Account not verified. OTP has been sent to your email.");
//             // setOtpPhase(true);
//             // setEnteredOtp("");
//             setIsBanned(true);
//             return;
//           }

//            else if (err.response?.status === 503) {
//             // User is not verified
//             toast.info("The service is temporarily unavailable due to maintenance.");
//             // setOtpPhase(true);
//             // setEnteredOtp("");
//             setIsMaintenance(true);
//             return;
//           }

//           toast.error(err.response?.data || "Login error", { toastId: "auth-toast" });
//         }
//       }
//     } catch (err) {
//       toast.error(err.response?.data || "Signup error", { toastId: "auth-toast" });
//     }
//   };

//   const handleOtpVerification = async () => {
//     try {
//       const res = await axiosInstance.post("/users/verify-otp", {
//         email: form.email,
//         otp: enteredOtp,
//       });

//       // setAccessToken(res.data.accessToken);
//       setUser(res.data.user.id); // <---- save user info here
//       toast.success("OTP verified!", { toastId: "auth-toast" });
//       setTimeout(() => navigate("/profile-setup"), 1000);
//     } catch (err) {
//       toast.error("Invalid OTP", { toastId: "auth-toast" });
//     }
//   };

//   if (isBanned) {
//     return <Banned />;
//   }

//    if (isMaintenance) {
//     return <Maintenance />;
//   }


//   if (otpPhase) {
//     return (
//       <div className="relative min-h-screen w-full overflow-hidden">
//         <div className="fixed inset-0 -z-10">
//           <Iridescence color={[0.4, 0.1, 0.5]} speed={1} amplitude={0.1} mouseReact={false} />
//         </div>
//         <ToastContainer position="top-right" autoClose={3000} transition={Bounce} theme="light" />
//         <div className="relative z-10 max-h-screen overflow-y-auto px-4 pt-20 pb-10">
//           <motion.div
//             initial={{ scale: 0.95, opacity: 0 }}
//             animate={{ scale: 1, opacity: 1 }}
//             transition={{ duration: 0.5 }}
//             className="w-full max-w-md mx-auto bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl p-6 sm:p-8"
//           >
//             <h2 className="text-2xl font-bold text-center text-white mb-6">Verify OTP</h2>
//             <input
//               type="text"
//               placeholder="Enter OTP"
//               value={enteredOtp}
//               onChange={(e) => setEnteredOtp(e.target.value)}
//               className="w-full mb-4 p-3 rounded-xl bg-white text-black placeholder-black outline-none"
//             />
//             <button
//               onClick={handleOtpVerification}
//               className="w-full py-3 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition"
//             >
//               Verify OTP
//             </button>

//             <div className="text-sm text-white/80 text-center mt-3">
//               Didn't receive OTP?{" "}
//               <span
//                 className="underline cursor-pointer text-rose-300"
//                 onClick={async () => {
//                   try {
//                     await axiosInstance.post("/users/resend-otp", { email: form.email });
//                     toast.success("OTP resent!");
//                   } catch {
//                     toast.error("Failed to resend OTP");
//                   }
//                 }}
//               >
//                 Resend OTP
//               </span>
//             </div>
//           </motion.div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="relative min-h-screen w-full overflow-hidden">
//       <div className="fixed inset-0 -z-10">
//         <Iridescence color={[0.4, 0.1, 0.5]} speed={1} amplitude={0.1} mouseReact={false} />
//       </div>
//       <ToastContainer position="top-right" autoClose={3000} transition={Bounce} theme="light" />
//       <div className="relative z-10 max-h-screen overflow-y-auto px-4 pt-20 pb-10">
//         <motion.div
//           initial={{ scale: 0.95, opacity: 0 }}
//           animate={{ scale: 1, opacity: 1 }}
//           transition={{ duration: 0.6 }}
//           className="w-full max-w-md mx-auto bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl p-6 sm:p-8"
//         >
//           <div className="w-28 mx-auto mb-4">
//             <Lottie animationData={coupleAnimation} loop />
//           </div>
//           <h2 className="text-3xl font-bold text-center text-white mb-6">
//             {isLogin ? "Welcome Back 💘" : "Create Your Love-Link 💕"}
//           </h2>

//           <form onSubmit={handleSubmit} className="space-y-4">
//             {/* {!isLogin && 
//             (
//               <motion.input
//                 type="text"
//                 name="name"
//                 value={form.name}
//                 onChange={handleChange}
//                 placeholder="Full Name"
//                 className="w-full p-3 rounded-xl bg-white text-black placeholder-black outline-none focus:ring-2 focus:ring-pink-500"
//               />
//             )
//             } */}
//             <motion.input
//               type="email"
//               name="email"
//               value={form.email}
//               onChange={handleChange}
//               // placeholder="Email (@mail.jiit.ac.in)"
//                             placeholder="Email"
//               className="w-full p-3 rounded-xl bg-white text-black placeholder-black outline-none focus:ring-2 focus:ring-pink-500"
//             />
//             {!forgotMode && (
//              <div className="relative">
//   <motion.input
//     type={showPassword ? "text" : "password"}
//     name="password"
//     value={form.password}
//     onChange={handleChange}
//     placeholder="Password"
//     className="w-full p-3 rounded-xl bg-white text-black placeholder-black outline-none focus:ring-2 focus:ring-pink-500 pr-10"
//   />
//   <span
//     className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-600"
//     onClick={() => setShowPassword(!showPassword)}
//   >
//      {showPassword ? (
//       <EyeOff size={24} strokeWidth={2.4} />
//     ) : (
//       <div className="relative">
//         {/* Eye outline */}
//         <Eye size={24} strokeWidth={2.4} />
//         {/* Eyeball (pupil) */}
//         <span className="absolute left-1/2 top-1/2 w-2 h-2 bg-violet-500 rounded-full -translate-x-1/2 -translate-y-1/2" />
//       </div>
//     )}
//   </span>
// </div>

//             )}
//             <motion.button
//               type="submit"
//               className="w-full py-3 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition"
//             >
//               {isLogin ? (forgotMode ? "Send OTP" : "Login") : "Sign Up"}
//             </motion.button>

//             {isLogin && !forgotMode && (
//               <div
//                 className="text-sm text-white/90 cursor-pointer text-right hover:underline"
//                 onClick={() => setForgotMode(true)}
//               >
//                 Forgot Password?
//               </div>
//             )}
//             {resettingPassword && (
//   <>
//     <motion.input
//       type="text"
//       placeholder="Enter OTP"
//       value={resetOtp}
//       onChange={(e) => setResetOtp(e.target.value)}
//       className="w-full p-3 rounded-xl bg-white text-black placeholder-black outline-none"
//     />
//    <div className="relative">
//   <motion.input
//     type={showNewPassword ? "text" : "password"}
//     placeholder="New Password"
//     value={newPassword}
//     onChange={(e) => setNewPassword(e.target.value)}
//     className="w-full p-3 rounded-xl bg-white text-black placeholder-black outline-none pr-10"
//   />
//   <span
//     className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-600"
//     onClick={() => setShowNewPassword(!showNewPassword)}
//   >
//     {showPassword ? (
//       <EyeOff size={24} strokeWidth={2.4} />
//     ) : (
//       <div className="relative">
//         {/* Eye outline */}
//         <Eye size={24} strokeWidth={2.4} />
//         {/* Eyeball (pupil) */}
//         <span className="absolute left-1/2 top-1/2 w-2 h-2 bg-violet-500 rounded-full -translate-x-1/2 -translate-y-1/2" />
//       </div>
//     )}

//   </span>
// </div>

//     <motion.button
//       type="button"
//       className="w-full py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition"
//       onClick={async () => {
//         if (!resetOtp || !newPassword) {
//           toast.error("Please fill all fields.");
//           return;
//         }

//         if (!validatePassword(newPassword)) {
//           toast.error("Password must have 1 capital, 1 symbol, 1 number",{ toastId: "auth-toast" });
//           return;
//         }

//         try {
//           await axiosInstance.post("/users/reset-password", {
//             email: form.email,
//             otp: resetOtp,
//             newPassword,
//           });

//           toast.success("Password reset successful.");
//           setForgotMode(false);
//           setResettingPassword(false);
//           setForm({ ...form, password: "" });
//         } catch (err) {
//           if (err.response?.status === 401) {
//             toast.error("Invalid OTP.");
//           } else if (err.response?.status === 404) {
//             toast.error("User not found.");
//           } else {
//             toast.error("Reset failed.");
//           }
//         }
//       }}
//     >
//       Reset Password
//     </motion.button>
//   </>
// )}

//           </form>

//           {/* <div className="text-center mt-4 text-white/80">or</div> */}

//           {/* <motion.button
//             type="button"
//             className="w-full mt-3 flex items-center justify-center gap-2 py-2 bg-white text-pink-700 rounded-xl hover:bg-pink-100 transition"
//             onClick={() => {
//               //toast.success("Logged in with Google");
//               setTimeout(() => navigate("/profile-setup"), 1200);
//             }}
//           >
//             <FaGoogle />
//             Continue with Google
//           </motion.button> */}

//           <div className="text-center mt-5 text-sm text-white/80">
//             {isLogin ? "New here?" : "Already have an account?"}{" "}
//             <span
//               className="text-rose-300 cursor-pointer font-semibold hover:underline"
//               onClick={() => {
//   setIsLogin(!isLogin);
//   setForgotMode(false);
//   setResettingPassword(false);
//   setForm({ name: "", email: "", password: "" });
// }}

//             >
//               {isLogin ? "Sign Up" : "Login"}
//             </span>
//           </div>
//         </motion.div>
//       </div>
//     </div>
//   );
// }






import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaGoogle } from "react-icons/fa";
import { toast, ToastContainer, Bounce } from "react-toastify";
import { motion } from "framer-motion";
import "react-toastify/dist/ReactToastify.css";
import Lottie from "lottie-react";
import coupleAnimation from "../animations/couple.json";
import Iridescence from "../components/Iridescence";
import axiosInstance, { setUser } from "../utils/axios";
import Banned from "./Banned";
import Maintenance from "./Maintenance";
import { Eye, EyeOff } from "lucide-react";


export default function LoginSignup() {
  const [resetOtp, setResetOtp] = useState("");
const [resettingPassword, setResettingPassword] = useState(false);
 
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [otpPhase, setOtpPhase] = useState(false);
  const [enteredOtp, setEnteredOtp] = useState("");
  const [forgotMode, setForgotMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [tempOtp, setTempOtp] = useState("");

  const [isBanned, setIsBanned] = useState(false);
    const [isMaintenance, setIsMaintenance] = useState(false);

const [showPassword, setShowPassword] = useState(false);
const [showNewPassword, setShowNewPassword] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const validatePassword = (pass) =>
    /[A-Z]/.test(pass) && /[0-9]/.test(pass) && /[!@#$%^&*]/.test(pass);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password } = form;

    if (!email || (!isLogin && (!password))) {
      toast.error("Please fill all fields",{ toastId: "auth-toast" });
      return;
    }

    // if (!email.endsWith("@mail.jiit.ac.in")) {
    //   toast.error("Only JIIT mail allowed");
    //   return;
    // }

    try {
      if (forgotMode) {
  if (!form.email) {
    toast.error("Please enter your email.");
    return;
  }

  // if (!form.email.endsWith("@mail.jiit.ac.in")) {
  //   toast.error("Only JIIT email allowed.");
  //   return;
  // }

  try {
    const res = await axiosInstance.post("/users/forgot-password", { email: form.email });
    
    // ✅ Only set this if API succeeded
    setResettingPassword(true); // Show Reset Password Phase
    toast.info("OTP sent to your email.");
  } catch (error) {
    // if (err.response?.status === 404) {
    //   toast.error("User not found.");
    // } else {
    //   toast.error("Something went wrong.");
    // }

  const message =
    error.response?.data?.message ||
    (typeof error.response?.data === "string"
      ? error.response.data
      : null) ||
    error.message ||
    "Something went wrong.";

  toast.error(message, { toastId: "auth-toast" });
}
  return;
}


      if (!isLogin) {
        // Signup flow
        if (!validatePassword(password)) {
          toast.error("Password must have 1 capital, 1 symbol, 1 number",{ toastId: "auth-toast" });
          return;
        }

        await axiosInstance.post("/users", {
          name,
          email,
          password,
        });

        setOtpPhase(true);
        setEnteredOtp("");
        toast.info("OTP sent to your email");
        return;
      } else {
        // Login flow
        try {
          const res = await axiosInstance.post("/users/login", { email, password });

          // If we reach here, user is verified
          // setAccessToken(res.data.accessToken);
          setUser(res.data.user.id); // <---- save user info here
          toast.success("Logged in!");
          setTimeout(() => navigate("/browse"), 1000);
        } catch (err) {
          if (err.response?.status === 401) {
  const message = err.response?.data;

  if (message === "Account not verified") {
    toast.info("Account not verified. OTP has been sent to your email.");
    setOtpPhase(true);
    setEnteredOtp("");
    return;
  }

  if (message === "Incorrect password") {
    toast.error("Incorrect password");
    return;
  }

  toast.error(message || "Login failed", { toastId: "auth-toast" });
  return;
}
 else if (err.response?.status === 403) {
  console.log(123);
            // User is not verified
            // toast.info("Account not verified. OTP has been sent to your email.");
            // setOtpPhase(true);
            // setEnteredOtp("");
            setIsBanned(true);
            return;
          }

           else if (err.response?.status === 503) {
            // User is not verified
            toast.info("The service is temporarily unavailable due to maintenance.");
            // setOtpPhase(true);
            // setEnteredOtp("");
            setIsMaintenance(true);
            return;
          }

          toast.error(err.response?.data || "Login error", { toastId: "auth-toast" });
        }
      }
    } catch (err) {
      toast.error(err.response?.data || "Signup error", { toastId: "auth-toast" });
    }
  };

  const handleOtpVerification = async () => {
    try {
      const res = await axiosInstance.post("/users/verify-otp", {
        email: form.email,
        otp: enteredOtp,
      });

      // setAccessToken(res.data.accessToken);
      setUser(res.data.user.id); // <---- save user info here
      toast.success("OTP verified!", { toastId: "auth-toast" });
      setTimeout(() => navigate("/profile-setup"), 1000);
    } catch (err) {
      toast.error("Invalid OTP", { toastId: "auth-toast" });
    }
  };

  if (isBanned) {
    return <Banned />;
  }

   if (isMaintenance) {
    return <Maintenance />;
  }


  // if (otpPhase) {
  //   return (
  //     <div className="relative min-h-screen w-full overflow-hidden">
  //       <div className="fixed inset-0 -z-10">
  //         <Iridescence color={[0.4, 0.1, 0.5]} speed={1} amplitude={0.1} mouseReact={false} />
  //       </div>
  //       <ToastContainer position="top-right" autoClose={3000} transition={Bounce} theme="light" />
  //       <div className="relative z-10 max-h-screen overflow-y-auto px-4 pt-20 pb-10">
  //         <motion.div
  //           initial={{ scale: 0.95, opacity: 0 }}
  //           animate={{ scale: 1, opacity: 1 }}
  //           transition={{ duration: 0.5 }}
  //           className="w-full max-w-md mx-auto bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl p-6 sm:p-8"
  //         >
  //           <h2 className="text-2xl font-bold text-center text-white mb-6">Verify OTP</h2>
  //           <input
  //             type="text"
  //             placeholder="Enter OTP"
  //             value={enteredOtp}
  //             onChange={(e) => setEnteredOtp(e.target.value)}
  //             className="w-full mb-4 p-3 rounded-xl bg-white text-black placeholder-black outline-none"
  //           />
  //           <button
  //             onClick={handleOtpVerification}
  //             className="w-full py-3 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition"
  //           >
  //             Verify OTP
  //           </button>

  //           <div className="text-sm text-white/80 text-center mt-3">
  //             Didn't receive OTP?{" "}
  //             <span
  //               className="underline cursor-pointer text-rose-300"
  //               onClick={async () => {
  //                 try {
  //                   await axiosInstance.post("/users/resend-otp", { email: form.email });
  //                   toast.success("OTP resent!");
  //                 } catch {
  //                   toast.error("Failed to resend OTP");
  //                 }
  //               }}
  //             >
  //               Resend OTP
  //             </span>
  //           </div>
  //         </motion.div>
  //       </div>
  //     </div>
  //   );
  // }



if (otpPhase) {
  const [timer, setTimer] = useState(50);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);

      return () => clearInterval(interval);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  const handleResend = async () => {
    try {
      await axiosInstance.post("/users/resend-otp", { email: form.email });
      toast.success("OTP resent!");
      setTimer(50);
      setCanResend(false);
    } catch {
      toast.error("Failed to resend OTP");
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <div className="fixed inset-0 -z-10">
        <Iridescence color={[0.4, 0.1, 0.5]} speed={1} amplitude={0.1} mouseReact={false} />
      </div>
      <ToastContainer position="top-right" autoClose={3000} transition={Bounce} theme="light" />
      <div className="relative z-10 max-h-screen overflow-y-auto px-4 pt-20 pb-10">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md mx-auto bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl p-6 sm:p-8"
        >
          <h2 className="text-2xl font-bold text-center text-white mb-6">Verify OTP</h2>
          <input
            type="text"
            placeholder="Enter OTP"
            value={enteredOtp}
            onChange={(e) => setEnteredOtp(e.target.value)}
            className="w-full mb-4 p-3 rounded-xl bg-white text-black placeholder-black outline-none"
          />
          <button
            onClick={handleOtpVerification}
            className="w-full py-3 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition"
          >
            Verify OTP
          </button>

          <div className="text-sm text-white/80 text-center mt-3">
            {!canResend ? (
              <span className="text-gray-400">
                Resend OTP in {timer}s
              </span>
            ) : (
              <span
                className="underline cursor-pointer text-rose-300"
                onClick={handleResend}
              >
                Resend OTP
              </span>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <div className="fixed inset-0 -z-10">
        <Iridescence color={[0.4, 0.1, 0.5]} speed={1} amplitude={0.1} mouseReact={false} />
      </div>
      <ToastContainer position="top-right" autoClose={3000} transition={Bounce} theme="light" />
      <div className="relative z-10 max-h-screen overflow-y-auto px-4 pt-20 pb-10">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md mx-auto bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl p-6 sm:p-8"
        >
          <div className="w-28 mx-auto mb-4">
            <Lottie animationData={coupleAnimation} loop />
          </div>
          <h2 className="text-3xl font-bold text-center text-white mb-6">
            {isLogin ? "Welcome Back 💘" : "Create Your Love-Link 💕"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* {!isLogin && 
            (
              <motion.input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Full Name"
                className="w-full p-3 rounded-xl bg-white text-black placeholder-black outline-none focus:ring-2 focus:ring-pink-500"
              />
            )
            } */}
            <motion.input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              // placeholder="Email (@mail.jiit.ac.in)"
                            placeholder="Email"
              className="w-full p-3 rounded-xl bg-white text-black placeholder-black outline-none focus:ring-2 focus:ring-pink-500"
            />
            {!forgotMode && (
             <div className="relative">
  <motion.input
    type={showPassword ? "text" : "password"}
    name="password"
    value={form.password}
    onChange={handleChange}
    placeholder="Password"
    className="w-full p-3 rounded-xl bg-white text-black placeholder-black outline-none focus:ring-2 focus:ring-pink-500 pr-10"
  />
  <span
    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-600"
    onClick={() => setShowPassword(!showPassword)}
  >
     {showPassword ? (
      <EyeOff size={24} strokeWidth={2.4} />
    ) : (
      <div className="relative">
        {/* Eye outline */}
        <Eye size={24} strokeWidth={2.4} />
        {/* Eyeball (pupil) */}
        <span className="absolute left-1/2 top-1/2 w-2 h-2 bg-violet-500 rounded-full -translate-x-1/2 -translate-y-1/2" />
      </div>
    )}
  </span>
</div>

            )}
            <motion.button
              type="submit"
              className="w-full py-3 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition"
            >
              {isLogin ? (forgotMode ? "Send OTP" : "Login") : "Sign Up"}
            </motion.button>

            {isLogin && !forgotMode && (
              <div
                className="text-sm text-white/90 cursor-pointer text-right hover:underline"
                onClick={() => setForgotMode(true)}
              >
                Forgot Password?
              </div>
            )}
            {resettingPassword && (
  <>
    <motion.input
      type="text"
      placeholder="Enter OTP"
      value={resetOtp}
      onChange={(e) => setResetOtp(e.target.value)}
      className="w-full p-3 rounded-xl bg-white text-black placeholder-black outline-none"
    />
   <div className="relative">
  <motion.input
    type={showNewPassword ? "text" : "password"}
    placeholder="New Password"
    value={newPassword}
    onChange={(e) => setNewPassword(e.target.value)}
    className="w-full p-3 rounded-xl bg-white text-black placeholder-black outline-none pr-10"
  />
  <span
    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-600"
    onClick={() => setShowNewPassword(!showNewPassword)}
  >
    {showPassword ? (
      <EyeOff size={24} strokeWidth={2.4} />
    ) : (
      <div className="relative">
        {/* Eye outline */}
        <Eye size={24} strokeWidth={2.4} />
        {/* Eyeball (pupil) */}
        <span className="absolute left-1/2 top-1/2 w-2 h-2 bg-violet-500 rounded-full -translate-x-1/2 -translate-y-1/2" />
      </div>
    )}

  </span>
</div>

    <motion.button
      type="button"
      className="w-full py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition"
      onClick={async () => {
        if (!resetOtp || !newPassword) {
          toast.error("Please fill all fields.");
          return;
        }

        if (!validatePassword(newPassword)) {
          toast.error("Password must have 1 capital, 1 symbol, 1 number",{ toastId: "auth-toast" });
          return;
        }

        try {
          await axiosInstance.post("/users/reset-password", {
            email: form.email,
            otp: resetOtp,
            newPassword,
          });

          toast.success("Password reset successful.");
          setForgotMode(false);
          setResettingPassword(false);
          setForm({ ...form, password: "" });
        } catch (err) {
          if (err.response?.status === 401) {
            toast.error("Invalid OTP.");
          } else if (err.response?.status === 404) {
            toast.error("User not found.");
          } else {
            toast.error("Reset failed.");
          }
        }
      }}
    >
      Reset Password
    </motion.button>
  </>
)}

          </form>

          {/* <div className="text-center mt-4 text-white/80">or</div> */}

          {/* <motion.button
            type="button"
            className="w-full mt-3 flex items-center justify-center gap-2 py-2 bg-white text-pink-700 rounded-xl hover:bg-pink-100 transition"
            onClick={() => {
              //toast.success("Logged in with Google");
              setTimeout(() => navigate("/profile-setup"), 1200);
            }}
          >
            <FaGoogle />
            Continue with Google
          </motion.button> */}

          <div className="text-center mt-5 text-sm text-white/80">
            {isLogin ? "New here?" : "Already have an account?"}{" "}
            <span
              className="text-rose-300 cursor-pointer font-semibold hover:underline"
              onClick={() => {
  setIsLogin(!isLogin);
  setForgotMode(false);
  setResettingPassword(false);
  setForm({ name: "", email: "", password: "" });
}}

            >
              {isLogin ? "Sign Up" : "Login"}
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
