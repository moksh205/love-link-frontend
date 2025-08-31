// import { useState, useEffect } from "react";

// export default function ProfileModal({ profile, onClose }) {
//   const [currentImageIndex, setCurrentImageIndex] = useState(0);

//   if (!profile) return null;

//   const images = profile.images && profile.images.length > 0
//     ? profile.images
//     : ["/default-profile.png"]; // fallback image

//   const handleImageClick = (e) => {
//     const bounds = e.currentTarget.getBoundingClientRect();
//     const clickX = e.clientX - bounds.left;

//     setCurrentImageIndex((prev) =>
//       clickX < bounds.width / 2
//         ? prev === 0
//           ? images.length - 1
//           : prev - 1
//         : prev === images.length - 1
//         ? 0
//         : prev + 1
//     );
//   };


//   return (
//     <div className="fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center">
//       <div
//         className="relative w-[90%] max-w-md h-[80vh] rounded-2xl overflow-hidden shadow-2xl cursor-pointer"
//         onClick={handleImageClick}
//       >
//         <img
//   src={images[currentImageIndex]}
//   alt={profile.name}
//   className="absolute inset-0 w-full h-full object-cover z-0"
//   onError={(e) => {
//     e.currentTarget.src = "/default-profile.png";
//   }}
// />


//         <div className="absolute bottom-0 w-full bg-white/10 backdrop-blur-md border-t border-white/20 rounded-t-3xl p-4 text-white z-10">
//           <h2 className="text-xl font-bold">
//             {profile.name}, {profile.age}
//           </h2>
//           <p className="text-sm mt-1 text-white/80">{profile.bio}</p>

//           <div className="mt-3 flex flex-wrap gap-2">
//             {(profile.interests || []).map((tag, i) => (
//               <span
//                 key={i}
//                 className="text-xs bg-white/20 px-2 py-1 rounded-full"
//               >
//                 {tag}
//               </span>
//             ))}
//           </div>

//           {profile.about && (
//             <div className="mt-4 bg-white/10 text-white text-sm p-3 rounded-xl border border-white/20">
//               <h3 className="font-semibold mb-1">✨ About Me:</h3>
//               <p>{profile.about}</p>
//             </div>
//           )}
//         </div>

//         <button
//           onClick={onClose}
//           className="absolute top-2 right-2 z-20 text-white text-xl bg-black/40 hover:bg-black/60 rounded-full px-2 py-1"
//         >
//           ✕
//         </button>
//       </div>
//     </div>
//   );
// }

import { useState } from "react";

export default function ProfileModal({ profile, onClose }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  if (!profile) return null;

  const images =
    profile.images && profile.images.length > 0
      ? profile.images
      : ["/default-profile.png"]; // fallback image

  const handleImageClick = (e) => {
    const bounds = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - bounds.left;

    setCurrentImageIndex((prev) =>
      clickX < bounds.width / 2
        ? prev === 0
          ? images.length - 1
          : prev - 1
        : prev === images.length - 1
        ? 0
        : prev + 1
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center">
      <div
        className="relative w-[90%] max-w-md h-[65vh] rounded-2xl overflow-hidden shadow-2xl cursor-pointer"
        onClick={handleImageClick}
      >
        {/* Background Image */}
        <img
          src={images[currentImageIndex]}
          alt={profile?.name || "Profile"}
          className="absolute inset-0 w-full h-full object-cover z-0"
          onError={(e) => {
            e.currentTarget.src = "/default-profile.png";
          }}
        />

        {/* Info Section */}
        <div className="absolute bottom-0 w-full bg-gradient-to-t from-black/70 via-black/40 to-transparent backdrop-blur-md p-5 text-white z-10">
          <h2 className="text-xl font-bold drop-shadow-lg">
            {profile?.name || "Unknown"}, {profile?.age || ""}
          </h2>
          <p className="text-sm mt-1 text-white/90">{profile?.bio || ""}</p>

          {/* Interests */}
          {/* <div className="mt-3 flex flex-wrap gap-2">
            {(profile?.interests || []).map((tag, i) => (
              <span
                key={i}
                className="text-xs bg-white/20 px-2 py-1 rounded-full backdrop-blur-sm"
              >
                {tag}
              </span>
            ))}
          </div> */}

          {/* About Section */}
          {profile?.about && (
            <div className="mt-3 bg-white/10 text-white/90 text-sm p-3 rounded-xl border border-white/20 shadow-md backdrop-blur-md">
              <h3 className="font-semibold mb-1">✨ About Me:</h3>
              <p>{profile.about}</p>
            </div>
          )}

          {/* Communication Style */}
{profile?.communicationStyle && (
  <div className="mt-3 bg-white/10 text-white/90 text-sm p-3 rounded-xl border border-white/20 shadow-md backdrop-blur-md">
    <h3 className="font-semibold mb-1">📱 Communication Style:</h3>
    <p>{profile.communicationStyle}</p>
  </div>
)}

{/* Love Language */}
{profile?.loveLanguage && (
  <div className="mt-3 bg-white/10 text-white/90 text-sm p-3 rounded-xl border border-white/20 shadow-md backdrop-blur-md">
    <h3 className="font-semibold mb-1">💞 Love Language:</h3>
    <p>{profile.loveLanguage}</p>
  </div>
)}

{/* Intellectual Turn-On */}
{profile?.intellectualTurnOn && (
  <div className="mt-3 bg-white/10 text-white/90 text-sm p-3 rounded-xl border border-white/20 shadow-md backdrop-blur-md">
    <h3 className="font-semibold mb-1">🧠 Intellectual Turn-On:</h3>
    <p>{profile.intellectualTurnOn}</p>
  </div>
)}

{/* Weekend Vibe */}
{profile?.weekendVibe && (
  <div className="mt-3 bg-white/10 text-white/90 text-sm p-3 rounded-xl border border-white/20 shadow-md backdrop-blur-md">
    <h3 className="font-semibold mb-1">📺 Weekend Vibe:</h3>
    <p>{profile.weekendVibe}</p>
  </div>
)}

        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 text-white text-xl bg-black/50 hover:bg-black/70 rounded-full w-8 h-8 flex items-center justify-center shadow-lg backdrop-blur-sm"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
