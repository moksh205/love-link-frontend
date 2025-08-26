// import { useState, useEffect } from "react";
// import { toast, ToastContainer, Bounce } from "react-toastify";
// import { FiArrowLeft } from "react-icons/fi";
// import Iridescence from "../../components/Iridescence";
// import "react-toastify/dist/ReactToastify.css";

// export default function Gender({ next, back }) {
//   const [gender, setGender] = useState("Custom"); // Default to Custom
//   const [customGender, setCustomGender] = useState("");

//   const genderOptions = ["Male", "Female"];

//   useEffect(() => {
//     const savedGender = localStorage.getItem("profile_gender");
//     if (savedGender) {
//       const normalized = savedGender.toLowerCase();
//       const match = genderOptions.find((g) => g.toLowerCase() === normalized);
//       if (match) {
//         setGender(match);
//       } else {
//         setGender("Custom");
//         setCustomGender(savedGender);
//       }
//     }
//   }, []);

//   const handleContinue = () => {
//     const finalGender = gender === "Custom" ? customGender.trim() : gender;

//     if (!finalGender) {
//       //toast.error("Please select or enter your gender.");
//       return;
//     }

//     localStorage.setItem("profile_gender", finalGender.toLowerCase());
//     //toast.success("Gender saved!");
//     setTimeout(() => next(), 1000);
//   };

//   return (
//     <div className="relative min-h-screen w-full overflow-hidden">
//       {/* Iridescence background */}
//       <div className="fixed inset-0 -z-10">
//         <Iridescence color={[0.4, 0.1, 0.5]} speed={1} amplitude={0.1} mouseReact={false} />
//       </div>

//       <ToastContainer position="top-right" autoClose={3000} transition={Bounce} theme="light" />

//       {/* 🔙 Back Button */}
//       <button onClick={back} className="absolute top-4 left-4 text-white text-xl z-20">
//         <FiArrowLeft size={24} />
//       </button>

//       <div className="relative z-10 flex items-center justify-center min-h-screen px-4 py-8">
//         <div className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl p-6 sm:p-8">
//           <h2 className="text-2xl sm:text-3xl font-bold text-white text-center mb-6">
//             Select Your Gender
//           </h2>

//           {/* Gender Options */}
//           <div className="flex flex-wrap justify-center gap-3 mb-4">
//             {genderOptions.map((option) => (
//               <button
//                 key={option}
//                 onClick={() => setGender(option)}
//                 className={`px-4 py-2 rounded-full font-medium text-sm sm:text-base transition-all duration-300 ${
//                   gender === option
//                     ? "bg-pink-600 text-white shadow"
//                     : "bg-white text-pink-600 border border-pink-300"
//                 }`}
//               >
//                 {option}
//               </button>
//             ))}
//           </div>

//           {/* Custom Gender Input */}
//           {/* {gender === "Custom" && (
//             <input
//               type="text"
//               value={customGender}
//               onChange={(e) => setCustomGender(e.target.value)}
//               placeholder="Enter your gender"
//               className="w-full px-5 py-3 rounded-full text-center bg-white/70 placeholder-gray-500 text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-pink-400 mb-4"
//             />
//           )} */}

//           <button
//             onClick={handleContinue}
//             className={`w-full py-3 font-semibold rounded-full transition-all ${
//               gender && (gender !== "Custom" || customGender.trim())
//                 ? "bg-rose-600 text-white hover:bg-rose-700"
//                 : "bg-gray-300 text-gray-500 cursor-not-allowed"
//             }`}
//             disabled={!gender || (gender === "Custom" && !customGender.trim())}
//           >
//             Continue
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }


import { useState, useEffect } from "react";
import { toast, ToastContainer, Bounce } from "react-toastify";
import { FiArrowLeft } from "react-icons/fi";
import Iridescence from "../../components/Iridescence";
import "react-toastify/dist/ReactToastify.css";

export default function Gender({ next, back }) {
  const [gender, setGender] = useState("Custom"); // Default to Custom
  const [customGender, setCustomGender] = useState("");

  const genderOptions = ["Male", "Female"];

  useEffect(() => {
    const savedGender = localStorage.getItem("profile_gender");
    if (savedGender) {
      const normalized = savedGender.toLowerCase();
      const match = genderOptions.find((g) => g.toLowerCase() === normalized);
      if (match) {
        setGender(match);
      } else {
        setGender("Custom");
        setCustomGender(savedGender);
      }
    }
  }, []);

  const handleContinue = () => {
    const finalGender = gender === "Custom" ? customGender.trim() : gender;
    if (!finalGender) return;

    localStorage.setItem("profile_gender", finalGender.toLowerCase());
    setTimeout(() => next(), 1000);
  };

 // Funny message function
const getFunnyMessage = () => {
  if (gender === "Male") return "Looking for a baddie, huh? 😏";
  if (gender === "Female") return "Hunting for a charming guy? 😉";
  return "Feeling mysterious today? ✨";
};


  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      {/* Iridescence background */}
      <div className="fixed inset-0 -z-10">
        <Iridescence
          color={[0.4, 0.1, 0.5]}
          speed={1}
          amplitude={0.1}
          mouseReact={false}
        />
      </div>

      <ToastContainer position="top-right" autoClose={3000} transition={Bounce} theme="light" />

      {/* 🔙 Back Button */}
      <button onClick={back} className="absolute top-4 left-4 text-white text-xl z-20">
        <FiArrowLeft size={24} />
      </button>

      <div className="relative z-10 flex items-center justify-center min-h-screen px-4 py-8">
        <div className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl p-6 sm:p-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-white text-center mb-6">
            Select Your Gender
          </h2>

          {/* Gender Options */}
          <div className="flex flex-wrap justify-center gap-3 mb-2">
            {genderOptions.map((option) => (
              <button
                key={option}
                onClick={() => setGender(option)}
                className={`px-4 py-2 rounded-full font-medium text-sm sm:text-base transition-all duration-300 ${
                  gender === option
                    ? "bg-pink-600 text-white shadow"
                    : "bg-white text-pink-600 border border-pink-300"
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          {/* Funny message */}
          <p className="text-center text-yellow-300 font-medium text-sm sm:text-base mb-4 drop-shadow">
            {getFunnyMessage()}
          </p>

          {/* Continue Button with gradient glow */}
          <button
            onClick={handleContinue}
            disabled={!gender || (gender === "Custom" && !customGender.trim())}
            className={`relative w-full py-3 font-semibold rounded-full overflow-hidden transition-all ${
              gender && (gender !== "Custom" || customGender.trim())
                ? "bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 text-white hover:from-pink-600 hover:via-rose-600 hover:to-purple-600"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            {/* Animated glowing overlay */}
            {gender && (gender !== "Custom" || customGender.trim()) && (
              <span className="absolute inset-0 bg-gradient-to-r from-pink-400 via-rose-400 to-purple-400 opacity-30 animate-[glow_2s_linear_infinite] rounded-full"></span>
            )}
            <span className="relative z-10">Continue</span>
          </button>
        </div>
      </div>
    </div>
  );
}
