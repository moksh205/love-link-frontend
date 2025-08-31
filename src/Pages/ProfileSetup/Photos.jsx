//  import { useState } from "react";
//  import { useNavigate } from "react-router-dom";
//  import { toast, ToastContainer } from "react-toastify";
//  import { FiArrowLeft } from "react-icons/fi";
//  import { MdDelete } from "react-icons/md";
//  
//  import axiosInstance from "../../utils/axios";
//  import "react-toastify/dist/ReactToastify.css";

// export default function Photos({ back }) {
//   const navigate = useNavigate();
//   const [images, setImages] = useState([]);

//   const handleImageChange = (e) => {
//     const files = Array.from(e.target.files);
//     const newImages = files.slice(0, 6 - images.length).map((file) => ({
//       url: URL.createObjectURL(file),
//       file,
//     }));
//     setImages((prev) => [...prev, ...newImages]);
//   };

//   const handleDelete = (index) => {
//     setImages((prev) => prev.filter((_, i) => i !== index));
//   };

//   const collectProfileData = () => {
//   const lifestyle = JSON.parse(localStorage.getItem("profile_lifestyle") || "{}");
//   const interests = JSON.parse(localStorage.getItem("profile_interests") || "[]");

//   return {
//     name: localStorage.getItem("profile_name"),
//     age: localStorage.getItem("profile_age"),
//     gender: localStorage.getItem("profile_gender"),
//     communicationStyle: interests[0] || "",
//     intellectualTurnOn: interests[1] || "",
//     loveLanguage: interests[2] || "",
//     weekendVibe: interests[3] || "",
//     relationshipGoal: lifestyle.relationshipGoal || "",
//     petPreference: lifestyle.petPreference || "",
//     partyStyle: lifestyle.partyStyle || "",
//     zodiacSign: lifestyle.zodiacSign || "",
//     about: "", // Optional: add field for "About"
//     branch: "", // Optional: add field for "Branch"
//   };
// };

// const convertToIsoDate = (dateStr) => {
//   if (!dateStr) return null;
//   const [day, month, year] = dateStr.split("-");
//   return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`; // "yyyy-MM-dd"
// };


//   const getUser = () => {
//     const user = localStorage.getItem("user");
//     return user ? JSON.parse(user) : null;
//   };

//   const submitProfile = async (withImages = true) => {
//     const user = getUser();
//     if (!user) {
//       //toast.error("User not found");
//       return;
//     }

//     const profile = collectProfileData();
//     const formData = new FormData();

//     formData.append(
//       "profile",
//       new Blob([JSON.stringify(profile)], { type: "application/json" })
//     );
//     formData.append("userId", user);

//     if (withImages) {
//       images.forEach((img) => {
//         formData.append("images", img.file);
//       });
//     }

//     try {
//       await axiosInstance.post("/user-profiles", formData, {
//         headers: {
//           // Authorization: `Bearer ${getAccessToken()}`,
//           "Content-Type": "multipart/form-data",
//         },
//       });

//       //toast.success("🎉 Profile created successfully!");
//       localStorage.removeItem("profile_current_step");
//       setTimeout(() => navigate("/browse"), 1000);
//     } catch (err) {
//       //toast.error("Failed to create profile");
//       console.error(err);
//     }
//   };

//   const handleSubmit = () => {
//     if (images.length === 0) {
//       //toast.error("Add at least 1 photo or skip.");
//       return;
//     }
//     submitProfile(true);
//   };

//   const handleSkip = () => {
//     submitProfile(false);
//   };

//   return (
//     <div className="relative min-h-screen w-full overflow-hidden">
//       <div className="fixed inset-0 -z-10">
//         <Iridescence color={[0.4, 0.1, 0.5]} speed={1} amplitude={0.1} mouseReact={false} />
//       </div>

//       <ToastContainer />

//       <button onClick={back} className="absolute top-4 left-4 text-white text-xl z-20">
//         <FiArrowLeft size={24} />
//       </button>

//       <div className="w-full max-w-md mx-auto mt-20 sm:mt-24 bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl p-6 sm:p-8 relative z-10">
//         <h2 className="text-2xl font-bold text-white text-center mb-2">
//           Add your recent pics
//         </h2>
//         <p className="text-sm text-white/90 text-center mb-6">
//           Add up to 6 photos for your profile.
//         </p>

//         <div className="grid grid-cols-3 gap-3">
//           {images.map((img, i) => (
//             <div key={i} className="relative w-full aspect-[3/4] rounded-lg overflow-hidden border border-rose-300 bg-gray-100">
//               <img src={img.url} alt={`img-${i}`} className="w-full h-full object-cover" />
//               <button
//                 onClick={() => handleDelete(i)}
//                 className="absolute top-1 right-1 p-1 rounded-full bg-white/90 text-rose-600 hover:text-red-600 shadow"
//               >
//                 <MdDelete size={20} />
//               </button>
//             </div>
//           ))}

//           {images.length < 6 &&
//             Array.from({ length: 6 - images.length }).map((_, i) => (
//               <label
//                 key={`upload-${i}`}
//                 htmlFor="image-upload"
//                 className="flex items-center justify-center aspect-[3/4] rounded-lg bg-white/30 border border-dashed border-rose-400 cursor-pointer hover:bg-rose-100 transition"
//               >
//                 <span className="text-rose-600 font-bold text-2xl">+</span>
//               </label>
//             ))}

//           <input
//             id="image-upload"
//             type="file"
//             accept="image/*"
//             onChange={handleImageChange}
//             className="hidden"
//             multiple
//           />
//         </div>

//         <button
//           onClick={handleSubmit}
//           disabled={images.length === 0}
//           className={`mt-6 w-full py-3 rounded-full font-semibold transition text-center ${
//             images.length > 0
//               ? "bg-rose-600 text-white hover:bg-rose-700"
//               : "bg-gray-300 text-gray-500 cursor-not-allowed"
//           }`}
//         >
//           Finish
//         </button>

//         <button
//           onClick={handleSkip}
//           className="mt-3 w-full text-sm text-white/80 underline hover:text-white/100 transition"
//         >
//           Skip for now
//         </button>
//       </div>
//     </div>
//   );
// }


import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { FiArrowLeft } from "react-icons/fi";
import { MdDelete } from "react-icons/md";
import { motion } from "framer-motion";

import axiosInstance from "../../utils/axios";
import "react-toastify/dist/ReactToastify.css";

export default function Photos({ back }) {
  const [isSubmitting, setIsSubmitting] = useState(false);


  const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB max
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png"
];

  const navigate = useNavigate();
  const [images, setImages] = useState([]);
  // const [images, setImages] = useState([]); // final cropped images
const [imageToCrop, setImageToCrop] = useState(null); // raw image for cropper
const [originalFile, setOriginalFile] = useState(null); // to keep reference to original file


  // const handleImageChange = (e) => {
  //   const files = Array.from(e.target.files);
  //   const newImages = files.slice(0, 6 - images.length).map((file) => ({
  //     url: URL.createObjectURL(file),
  //     file,
  //   }));
  //   setImages((prev) => [...prev, ...newImages]);
  // };


//   const handleImageChange = (e) => {
//   const files = Array.from(e.target.files);
//   const allowedCount = 6 - images.length;
//   const validFiles = [];

//   for (const file of files) {
//     if (!ALLOWED_TYPES.includes(file.type)) {
//       // You can show toast error here if you want:
//       // toast.error(`File "${file.name}" is not a supported image format.`);
//       continue;
//     }
//     if (file.size > MAX_IMAGE_SIZE) {
//       // toast.error(`File "${file.name}" exceeds max size of 5MB.`);
//       continue;
//     }
//     validFiles.push(file);
//     if (validFiles.length >= allowedCount) break;
//   }

//   const newImages = validFiles.map((file) => ({
//     url: URL.createObjectURL(file),
//     file,
//   }));

//   setImages((prev) => [...prev, ...newImages]);
// };




// const handleImageChange = (e) => {
//   const file = e.target.files?.[0];
//   if (!file) return;

//   // Validate type and size
//   if (!ALLOWED_TYPES.includes(file.type)) {
//     // toast.error("Unsupported file type");
//     return;
//   }

//   if (file.size > MAX_IMAGE_SIZE) {
//     // toast.error("File is too large");
//     return;
//   }

//   // Add to state
//   const newImage = {
//     url: URL.createObjectURL(file),
//     file,
//   };

//   setImages((prev) => [...prev, newImage]);

//   // Reset input so same file can be selected again if needed
//   e.target.value = null;
// };



const handleImageChange = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  if (!ALLOWED_TYPES.includes(file.type)) return;
  if (file.size > MAX_IMAGE_SIZE) return;

  setOriginalFile(file);
  setImageToCrop(URL.createObjectURL(file));

  // Reset file input so user can re-select the same file again
  e.target.value = null;
};

const handleCropped = (croppedBlob) => {
  const newImage = {
    file: croppedBlob,
    url: URL.createObjectURL(croppedBlob),
  };
  setImages((prev) => [...prev, newImage]);
  setImageToCrop(null); // Close crop modal
};

  // const handleDelete = (index) => {
  //   setImages((prev) => prev.filter((_, i) => i !== index));
  // };

  const handleDelete = (index) => {
  const img = images[index];
  if (img.file) {
    URL.revokeObjectURL(img.url); // Clean up memory
  }
  setImages((prev) => prev.filter((_, i) => i !== index));
};


  const collectProfileData = () => {
    const lifestyle = JSON.parse(localStorage.getItem("profile_lifestyle") || "{}");
    const interests = JSON.parse(localStorage.getItem("profile_interests") || "{}");

    return {
      name: localStorage.getItem("profile_name"),
      age: localStorage.getItem("profile_age"),
      gender: localStorage.getItem("profile_gender"),
      communicationStyle: interests.communication || "",
      intellectualTurnOn: interests.intellectual || "",
      loveLanguage: interests.loveLanguage || "",
      weekendVibe: interests.weekend || "",
      relationshipGoal: lifestyle.relationshipGoal || "",
      petPreference: lifestyle.petPreference || "",
      partyStyle: lifestyle.partyStyle || "",
      zodiacSign: lifestyle.zodiacSign || "",
      about: "",
      branch: "",
    };
  };

  const getUser = () => {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  };

  // const submitProfile = async (withImages = true) => {
  //   const user = getUser();
  //   if (!user) return;

  //   const profile = collectProfileData();
  //   const formData = new FormData();
  //   formData.append(
  //     "profile",
  //     new Blob([JSON.stringify(profile)], { type: "application/json" })
  //   );
  //   formData.append("userId", user);

  //   if (withImages) {
  //     images.forEach((img) => formData.append("images", img.file));
  //   }

  //   try {
  //     await axiosInstance.post("/user-profiles", formData, {
  //       headers: { "Content-Type": "multipart/form-data" },
  //     });
  //     localStorage.removeItem("profile_current_step");
  //     setTimeout(() => navigate("/browse"), 1000);
  //   } catch (err) {
  //     console.error(err);
  //   }
  // };

  const submitProfile = async (withImages = true) => {
  const user = getUser();
  if (!user) return;

  const profile = collectProfileData();
  const formData = new FormData();
  formData.append(
    "profile",
    new Blob([JSON.stringify(profile)], { type: "application/json" })
  );
  formData.append("userId", user);

  if (withImages) {
    images.forEach((img) => formData.append("images", img.file));
  }

  try {
    await axiosInstance.post("/user-profiles", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    // ✅ Clear all profile-related data from localStorage
    localStorage.removeItem("profile_current_step");
    localStorage.removeItem("profile_name");
    localStorage.removeItem("profile_age");
    localStorage.removeItem("profile_gender");
    localStorage.removeItem("profile_interests");
    localStorage.removeItem("profile_lifestyle");

    // Optional: Also clear the "user" key if it's temporary or session-based
    // localStorage.removeItem("user");

    setTimeout(() => navigate("/browse"), 1000);
  } catch (err) {
    // console.error(err);
  }
};


  // const handleSubmit = () => {
  //   if (images.length === 0) return;
  //   submitProfile(true);
  // };


  const handleSubmit = () => {
  if (images.length === 0 || isSubmitting) return;

  setIsSubmitting(true);
  submitProfile(true);
};

  // const handleSkip = () => {
  //   submitProfile(false);
  // };


  const handleSkip = () => {
  if (isSubmitting) return;

  setIsSubmitting(true);
  submitProfile(false);
};

{imageToCrop && (
  <CropModal
    imageSrc={imageToCrop}
    onCropComplete={handleCropped}
    onClose={() => setImageToCrop(null)}
  />
)}

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      
      <ToastContainer />

      <button onClick={back} className="absolute top-4 left-4 text-white text-xl z-20">
        <FiArrowLeft size={24} />
      </button>

      <div className="w-full max-w-md mx-auto mt-20 sm:mt-24 bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl p-6 sm:p-8 relative z-10">
        <h2 className="text-2xl font-bold text-white text-center mb-2">Add your recent pics</h2>
        <p className="text-sm text-white/90 text-center mb-6">Add up to 6 photos for your profile.</p>

        <div className="grid grid-cols-3 gap-3">
          {images.map((img, i) => (
            <div key={i} className="relative w-full aspect-[3/4] rounded-lg overflow-hidden border border-rose-300 bg-gray-100">
              <img src={img.url} alt={`img-${i}`} className="w-full h-full object-cover" />
              <motion.button
                onClick={() => handleDelete(i)}
                whileTap={{ scale: 0.9 }}
                className="absolute top-1 right-1 p-1 rounded-full bg-white/90 text-rose-600 hover:text-red-600 shadow"
              >
                <MdDelete size={20} />
              </motion.button>
            </div>
          ))}

          {/* {images.length < 6 &&
            Array.from({ length: 6 - images.length }).map((_, i) => (
              <label
                key={`upload-${i}`}
                htmlFor="image-upload"
                className="flex items-center justify-center aspect-[3/4] rounded-lg bg-white/30 border border-dashed border-rose-400 cursor-pointer hover:bg-rose-100 transition"
              >
                <span className="text-rose-600 font-bold text-2xl">+</span>
              </label>
            ))} */}


{images.length < 6 &&
  Array.from({ length: 6 - images.length }).map((_, i) => (
    <label
      key={`upload-${i}`}
      className="flex items-center justify-center aspect-[3/4] rounded-lg bg-white/30 border border-dashed border-rose-400 cursor-pointer hover:bg-rose-100 transition relative"
    >
      <span className="text-rose-600 font-bold text-2xl">+</span>
      <input
        type="file"
        accept="image/jpeg,image/jpg,image/png"
        onChange={handleImageChange}
        className="absolute inset-0 opacity-0 cursor-pointer"
        disabled={images.length >= 6}
      />
    </label>
  ))}



          {/* <input
            id="image-upload"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
            multiple
          /> */}

          {/* <input
  id="image-upload"
  type="file"
  accept="image/jpeg,image/jpg,image/png,image/gif,image/webp,image/avif"
  onChange={handleImageChange}
  className="hidden"
  multiple
  disabled={images.length >= 6}
/> */}


<input
  id="image-upload"
  type="file"
  accept="image/jpeg,image/jpg,image/png"
  onChange={handleImageChange}
  className="hidden"
  multiple={false}
/>


        </div>

        {/* <motion.button
          onClick={handleSubmit}
          disabled={images.length === 0}
          whileHover={images.length > 0 ? { scale: 1.05 } : {}}
          whileTap={{ scale: 0.95 }}
          className={`mt-6 w-full py-3 rounded-full font-semibold transition text-center ${
            images.length > 0
              ? "bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 text-white shadow-lg hover:shadow-pink-400/50"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          Finish
        </motion.button> */}


        <motion.button
  onClick={handleSubmit}
  disabled={images.length === 0 || isSubmitting}
  whileHover={images.length > 0 && !isSubmitting ? { scale: 1.05 } : {}}
  whileTap={{ scale: 0.95 }}
  className={`mt-6 w-full py-3 rounded-full font-semibold transition text-center ${
    images.length > 0 && !isSubmitting
      ? "bg-gradient-to-r from-pink-500 via-rose-500 to-purple-500 text-white shadow-lg hover:shadow-pink-400/50"
      : "bg-gray-300 text-gray-500 cursor-not-allowed"
  }`}
>
  {isSubmitting ? "Finishing..." : "Finish"}
</motion.button>


        <motion.button
          onClick={handleSkip}
          whileTap={{ scale: 0.95 }}
          className="mt-3 w-full text-sm text-white/80 underline hover:text-white/100 transition"
        >
          Skip for now
        </motion.button>
      </div>
    </div>
  );
}







// import { useState, useEffect } from "react";
// // import EditProfileModal from "./EditProfileModal"; // Adjust path if needed
// import EditProfileModal from"../EditProfileModal";
// import { motion } from "framer-motion";
// import Loading from "../../components/Loading";
// import axiosInstance, { getUser } from "../../utils/axios";

// export default function Profile() {
//   const [userProfile, setUserProfile] = useState(null);
//   const [isEditing, setIsEditing] = useState(false);

//   const currentUser = getUser(); // User object stored in localStorage
//   const userId = currentUser; // Make sure user object has id field

//   // useEffect(() => {
//   //   if (!userId) return;

//   //   const fetchProfile = async () => {
//   //     try {
//   //       const response = await axiosInstance.get(`/user-profiles/${userId}`, {
//   //         // headers: {
//   //         //   Authorization: `Bearer ${getAccessToken()}`,
//   //         // },
//   //       });
//   //       // If your backend stores interests as JSON string, parse here:
//   //       let profileData = response.data;

//   //       // Optional: Parse interests if needed
//   //       if (typeof profileData.interests === "string") {
//   //         try {
//   //           profileData.interests = JSON.parse(profileData.interests);
//   //         } catch {
//   //           profileData.interests = [];
//   //         }
//   //       }

//   //       setUserProfile(profileData);
//   //     } catch (error) {
//   //       console.error("Failed to fetch profile:", error);
//   //     }
//   //   };

//   //   fetchProfile();
//   // }, [userId]);


//   const fetchProfile = async () => {
//   if (!userId) return;

//   try {
//     const response = await axiosInstance.get(`/user-profiles/${userId}`);
//     let profileData = response.data;

//     if (typeof profileData.interests === "string") {
//       try {
//         profileData.interests = JSON.parse(profileData.interests);
//       } catch {
//         profileData.interests = [];
//       }
//     }

//     setUserProfile(profileData);
//   } catch (error) {
//     // console.error("Failed to fetch profile:", error);
//   }
// };

// useEffect(() => {
//   fetchProfile();
// }, [userId]);


//   if (!userProfile) {
//     return (
//       <div className="text-center mt-10 text-white"><Loading></Loading></div>
//     );
//   }

//   return (
//     <div className="flex flex-col items-center min-h-screen py-10 px-4 bg-transparent">
//       {/* Profile Card */}
//       <div className="w-full max-w-md bg-white/10 backdrop-blur-md rounded-3xl p-6 shadow-xl border border-white/20 relative">
//         {/* Edit Button */}
//         <button
//           onClick={() => setIsEditing(true)}
//           className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 p-2 rounded-full text-white"
//           aria-label="Edit Profile"
//         >
//           ✏️
//         </button>

//         {/* Profile Image */}
//         <div className="flex justify-center mb-4">
//           <img
//             src={userProfile?.photos?.[0]?.base64 || "/default-profile.png"}
//             alt={userProfile.name || "Profile"}
//             className="w-28 h-28 r
//             ounded-full border-4 border-pink-500 object-cover"
//           />
//         </div>

//         {/* Name + Age */}
//         <h1 className="text-center text-2xl font-bold text-white">
//           {userProfile.name}, {userProfile.age}
//         </h1>

//         {/* Bio */}
//         <p className="text-center text-white/80 mt-2 text-sm">
//           {userProfile.bio || userProfile.about}
//         </p>

//         {/* Interests */}
//         <div className="flex justify-center gap-2 mt-3 flex-wrap">
//           {(userProfile.interests || []).map((tag, i) => (
//             <span
//               key={i}
//               className="bg-pink-200 text-pink-700 text-xs px-3 py-1 rounded-full"
//             >
//               {tag}
//             </span>
//           ))}
//         </div>

//         {/* About Me */}
//         {userProfile.about && (
//           <div className="mt-4 bg-white/20 backdrop-blur-sm text-pink-100 text-sm p-4 rounded-xl">
//             <h3 className="font-semibold mb-2">✨ About Me:</h3>
//             <p>{userProfile.about}</p>
//           </div>
//         )}
//       </div>

//       {/* 🚀 Upcoming Features */}
//       <motion.div
//         initial={{ opacity: 0, y: 40 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.6, delay: 0.3 }}
//         className="mt-10 w-full max-w-md px-4"
//       >
//         <div className="text-center mb-4">
//           <h3 className="inline-block px-4 py-2 rounded-full text-white text-base font-semibold border border-white/20 backdrop-blur-md bg-white/10 shadow-sm">
//             🚀 Upcoming Features
//           </h3>
//         </div>

//         <div className="grid grid-cols-2 gap-4">
//           {/* Secret Crush */}
//           <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-3 flex flex-col items-center text-center text-white">
//             <span className="text-lg">💘</span>
//             <p className="text-sm font-medium mt-1">Secret Crush</p>
//             <span className="text-xs mt-1 text-yellow-300">Coming Soon</span>
//           </div>

//           {/* Anonymous Texting */}
//           <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-3 flex flex-col items-center text-center text-white">
//             <span className="text-lg">🕵️</span>
//             <p className="text-sm font-medium mt-1">Anonymous Texting</p>
//             <span className="text-xs mt-1 text-yellow-300">Coming Soon</span>
//           </div>

//           {/* Confession Board */}
//           <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-3 flex flex-col items-center text-center text-white col-span-2">
//             <span className="text-lg">📃</span>
//             <p className="text-sm font-medium mt-1">JIIT Confession Board</p>
//             <span className="text-xs mt-1 text-yellow-300">Coming Soon</span>
//           </div>
//         </div>
//       </motion.div>

//       {/* Edit Modal */}
//       {isEditing && (
//         // <EditProfileModal
//         //   profile={userProfile}
//         //   onClose={() => setIsEditing(false)}
//         //   onSave={(updated) => setUserProfile(updated)}
//         // />

//         <EditProfileModal
//   profile={userProfile}
//   onClose={() => setIsEditing(false)}
//   onSave={() => {
//     fetchProfile(); // 🔁 Refetch updated profile
//     setIsEditing(false);
//   }}
// />

//       )}
//     </div>
//   );
// }
