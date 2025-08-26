// import { useState, useEffect } from "react";
// import Stack from "../components/Stack";
// import ProfileCard from "../components/ProfileCard";
// import axiosInstance, {fetchProfile} from "../utils/axios"; // your configured axios instance
// import Loading from "../components/Loading";

// export default function Browse() {
//   const [filteredProfiles, setFilteredProfiles] = useState([]);
//   const [loading, setLoading] = useState(true);
// const [profile, setProfile] = useState({});

//   useEffect(() => {

//     const loadProfile = async () => {
//       try {
//         const data = await fetchProfile();

//         setProfile(data);
//     console.log("profile1 "+data.gender);

//       } catch (err) {
//         console.error("Error loading profile:", err);
//       }
//     };
// loadProfile();
//   }, []);

//  useEffect(() => {
//   if (!profile || !profile.gender || typeof profile.gender !== "string") return;

//   const myGender = profile.gender.trim().toLowerCase();
//   const lookingFor =
//     myGender === "male" ? "female" : myGender === "female" ? "male" : null;

//   if (!lookingFor) return;

//   const fetchProfiles = async () => {
//     setLoading(true); // ✅ This ensures loading is triggered properly

//     try {
//       const response = await axiosInstance.get("user-profiles/browse", {
//         params: { lookingForGender: lookingFor, page: 0, size: 20 },
//       });

//       const content = response.data.content.map((profile) => ({
//         ...profile,
//         images: profile.photos || [],
//       }));

//       setFilteredProfiles(content);
//     } catch (error) {
//       console.error("Error fetching profiles:", error);
//     } finally {
//       setLoading(false); // ✅ Always set loading to false
//     }
//   };

//   fetchProfiles();
// }, [profile]);


//   return (
//     <div className="fixed inset-0 overflow-hidden z-0">
//       {/* Logo */}
//       <div className="absolute top-4 left-4 z-20">
//         <h1 className="text-xl sm:text-2xl font-bold text-white drop-shadow-md">
//           Love-Link 💖
//         </h1>
//       </div>

//       {/* Card Stack Centered */}
//       <div className="w-full h-full flex items-center justify-center z-10">
//         {loading ? (
//           <Loading/>
//         ) : filteredProfiles.length === 0 ? (
//           <p className="text-white">No matching profiles found.</p>
//         ) : (
//           <Stack
//             cardsData={filteredProfiles}
//             randomRotation={true}
//             sensitivity={160}
//             sendToBackOnClick={false}
//             cardDimensions={{ width: 360, height: 540 }}
//             renderCard={(profile) => <ProfileCard profile={profile} />}
//           />
//         )}
//       </div>
//     </div>
//   );
// }


import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Stack from "../components/Stack";
import ProfileCard from "../components/ProfileCard";
import axiosInstance, { fetchProfile } from "../utils/axios";
import Loading from "../components/Loading";

export default function Browse() {
  const [filteredProfiles, setFilteredProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({});
  const [showGenderPopup, setShowGenderPopup] = useState(false);

  const navigate = useNavigate(); // ✅ React Router hook for navigation

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await fetchProfile();
        setProfile(data);

        if (!data.gender || typeof data.gender !== "string" || !data.gender.trim()) {
          setShowGenderPopup(true);
          setLoading(false);
        } else {
          setShowGenderPopup(false);
        }
      } catch (err) {
        // console.error("Error loading profile:", err);
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  useEffect(() => {
    if (showGenderPopup) return;

    if (!profile || !profile.gender || typeof profile.gender !== "string") return;

    const myGender = profile.gender.trim().toLowerCase();
    const lookingFor =
      myGender === "male" ? "female" : myGender === "female" ? "male" : null;

    if (!lookingFor) return;

    const fetchProfiles = async () => {
      setLoading(true);

      try {
        const response = await axiosInstance.get("user-profiles/browse", {
          params: { lookingForGender: lookingFor, page: 0, size: 20 },
        });

        const content = response.data.content.map((profile) => ({
          ...profile,
          images: profile.photos || [],
        }));

        setFilteredProfiles(content);
      } catch (error) {
        // console.error("Error fetching profiles:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfiles();
  }, [profile, showGenderPopup]);

  // ✅ Gender popup with navigate button
  const GenderPopup = () => (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-8 text-center">
        <h2 className="text-3xl font-bold mb-4 text-gray-900">Gender Not Set</h2>
        <p className="text-gray-700 mb-6">
          Please set your gender in the <span className="font-semibold text-blue-600">Profile</span> tab before browsing.
        </p>
        <p className="text-sm text-gray-500 mb-8">
          You can update your gender anytime in your profile settings.
        </p>
        <button
          onClick={() => navigate("/profile")} // ✅ Navigate to /profile route
          className="inline-block bg-blue-600 text-white font-semibold px-6 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Go to Profile
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 overflow-hidden z-0">
      {/* Logo */}
      <div className="absolute top-4 left-4 z-20">
        <h1 className="text-xl sm:text-2xl font-bold text-white drop-shadow-md">
          Love-Link 💖
        </h1>
      </div>

      {/* Main content */}
      <div className="w-full h-full flex items-center justify-center z-10">
        {loading ? (
          <Loading />
        ) : showGenderPopup ? (
          <GenderPopup />
        ) : filteredProfiles.length === 0 ? (
          <p className="text-white">No matching profiles found.</p>
        ) : (
          <Stack
            cardsData={filteredProfiles}
            randomRotation={true}
            sensitivity={160}
            sendToBackOnClick={false}
            cardDimensions={{ width: 360, height: 540 }}
            renderCard={(profile) => <ProfileCard profile={profile} />}
          />
        )}
      </div>
    </div>
  );
}
