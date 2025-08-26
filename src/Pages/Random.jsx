import { useEffect, useState } from "react";
import profiles from "../data/profiles.json";
import { FaUserCheck, FaHeart, FaTimes } from "react-icons/fa";
import Confetti from "react-confetti";
import { useWindowSize } from "@react-hook/window-size";
import { motion, AnimatePresence } from "framer-motion"; // ✅ added AnimatePresence for animation
import PixelCard from "../components/PixelCard"; 
import { useNavigate } from "react-router-dom";
import axiosInstance, { fetchProfile } from "../utils/axios"; // Adjust path if needed

const tabs = ["Random Match", "Matches Received", "Matches Sent", "Match History"];

export default function Random() {
  // const [currentUser, setCurrentUser] = useState(null);
const [showGenderPopup, setShowGenderPopup] = useState(false);
// const [loading, setLoading] = useState(false); // already declared

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [matchData, setMatchData] = useState({ received: [], sent: [], history: [] });
  const [currentUser, setCurrentUser] = useState(null);
  const [message, setMessage] = useState("");
  const [showProfile, setShowProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [newRandomMatch, setNewRandomMatch] = useState(null); // ✅ new state
  const [width, height] = useWindowSize();

//   useEffect(() => {
//   const fetchCurrentUser = async () => {
//     try {
//       const res = await axiosInstance.get("/users/me"); // adjust to your profile endpoint
//       const user = res.data;
//       setCurrentUser(user);

//       if (!user.gender || typeof user.gender !== "string" || !user.gender.trim()) {
//         setShowGenderPopup(true);
//       } else {
//         setShowGenderPopup(false);
//       }
//     } catch (error) {
//       console.error("Failed to fetch user profile:", error);
//       setShowGenderPopup(true);
//     }
//   };

//   fetchCurrentUser();
// }, []);


  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await fetchProfile();
        // setProfile(data);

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
  const fetchMatchData = async () => {
    try {
      setLoading(true);

      const [receivedRes, sentRes, historyRes] = await Promise.all([
        axiosInstance.get("actions/matchReceived"),
        axiosInstance.get("actions/matchSent"),
        axiosInstance.get("actions/randomMatches"), // 👈 ADD this line
      ]);

      const transformProfile = (p) => ({
        id: p.id,
        name: p.name,
        age: p.age,
        bio: p.about || "",
        confirmed: true, // ✅ Mark history matches as confirmed
        images: p.photos?.map(photo => photo.base64 || photo.url) || [],
      });

      setMatchData({
        received: receivedRes.data.content.map(transformProfile),
        sent: sentRes.data.content.map(transformProfile),
        history: historyRes.data.content.map(transformProfile), // 👈 ADD this
      });

      // Optional: Save to localStorage
      localStorage.setItem("matchData", JSON.stringify({
        received: receivedRes.data.content.map(transformProfile),
        sent: sentRes.data.content.map(transformProfile),
        history: historyRes.data.content.map(transformProfile),
      }));
    } catch (error) {
      // console.error("Error fetching match data", error);
      setMessage("⚠️ Failed to load matches. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Optional: Load from cache first
  const local = localStorage.getItem("matchData");
  if (local) {
    setMatchData(JSON.parse(local));
  }

  fetchMatchData(); // 👈 keep this
}, []);


  const getOppositeProfiles = () =>
    profiles.filter(
      (p) =>
        p.gender !== currentUser.gender &&
        !matchData.sent.some((m) => m.id === p.id) &&
        !matchData.received.some((m) => m.id === p.id) &&
        !matchData.history.some((m) => m.id === p.id)
    );

  const canMatch = () => {
    const last = localStorage.getItem("lastMatchTime");
    if (!last) return true;
    return Date.now() - parseInt(last, 10) > 7 * 24 * 60 * 60 * 1000;
  };

  const makeMatch = async () => {
  if (!canMatch()) {
    setMessage("⏳ Only 1 match allowed per week.");
    return;
  }

  setLoading(true);
  setMessage("");
  setNewRandomMatch(null);

  try {
    const res = await axiosInstance.post("/actions/random-match");
    const match = res.data;

    // Update match data with new match
    const updated = {
      ...matchData,
      sent: [...matchData.sent, { ...match, confirmed: false }],
    };
    setMatchData(updated);
    localStorage.setItem("matchData", JSON.stringify(updated));
    // localStorage.setItem("lastMatchTime", Date.now().toString());

    setNewRandomMatch(match);
    setMessage(`💘 You sent a match to ${match.name}`);
  } catch (err) {
    if (err.response?.status === 404) {
      setMessage("😔 No more matches available.");
    } else if (err.response?.status === 401) {
      setMessage("❌ You must be logged in to match.");
    } else {
      setMessage("⚠️ Something went wrong.");
    }
    // console.error("Random match failed:", err);
  } finally {
    setLoading(false);
    setTimeout(() => setNewRandomMatch(null), 6000);
  }
};

 const confirmMatch = async (id) => {
  try {
    await axiosInstance.post(`/actions/match/${id}/approve`);

    const profile = matchData.received.find((p) => p.id === id);
    const updated = {
      ...matchData,
      received: matchData.received.filter((p) => p.id !== id),
      history: [...matchData.history, { ...profile, confirmed: true }],
    };

    setMatchData(updated);
    localStorage.setItem("matchData", JSON.stringify(updated));

    const allowedChats = JSON.parse(localStorage.getItem("allowedChats") || "[]");
    if (!allowedChats.includes(id)) {
      allowedChats.push(id);
      localStorage.setItem("allowedChats", JSON.stringify(allowedChats));
    }

    setMessage("✅ Match confirmed! Start chatting now.");
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
  } catch (error) {
    // console.error("Approve failed", error);
    setMessage("❌ Failed to confirm match.");
  }
};


 const rejectMatch = async (id) => {
  try {
    await axiosInstance.post(`/actions/match/${id}/reject`);
    const updated = {
      ...matchData,
      received: matchData.received.filter((p) => p.id !== id),
    };
    setMatchData(updated);
    localStorage.setItem("matchData", JSON.stringify(updated));
    setMessage("❌ Match declined.");
  } catch (error) {
    // console.error("Reject failed", error);
    setMessage("❌ Failed to reject match.");
  }
};


  const getData = () => {
    if (activeTab === 1) return matchData.received;
    if (activeTab === 2) return matchData.sent;
    if (activeTab === 3) return matchData.history;
    return [];
  };

  if (showGenderPopup) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-8 text-center">
        <h2 className="text-3xl font-bold mb-4 text-gray-900">Gender Not Set</h2>
        <p className="text-gray-700 mb-6">
          Please set your gender in the <span className="font-semibold text-blue-600">Profile</span> tab before using Random Match.
        </p>
        <p className="text-sm text-gray-500 mb-8">
          You can update your gender anytime in your profile settings.
        </p>
        <button
          onClick={() => navigate("/profile")}
          className="inline-block bg-blue-600 text-white font-semibold px-6 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Go to Profile
        </button>
      </div>
    </div>
  );
}


  return (
    
    <div className="relative min-h-screen px-4 pt-20 pb-32 bg-transparent backdrop-blur-md text-white overflow-hidden">
      {/* Background glow */}
      <div className="absolute w-72 h-72 bg-pink-300 opacity-20 rounded-full blur-3xl top-0 left-0 animate-pulse" />
      <div className="absolute w-72 h-72 bg-purple-300 opacity-20 rounded-full blur-3xl bottom-0 right-0 animate-pulse" />

      {showConfetti && <Confetti width={width} height={height} />}

      <h1 className="text-3xl font-bold text-center mb-6 z-10 relative">🎲 Random Match</h1>

 {/* Tabs */}
<div className="flex justify-between gap-2 px-4 mb-6 z-10 relative">
  {tabs.map((tab, i) => (
    <button
      key={i}
      onClick={() => {
        setActiveTab(i);
        setMessage("");
        setNewRandomMatch(null);
      }}
      className={`flex-1 h-16 rounded-xl text-[13px] sm:text-sm font-semibold px-2 py-2 text-center leading-tight transition-all duration-200 border ${
        activeTab === i
          ? "bg-pink-500 text-white border-pink-500 shadow-lg"
          : "bg-white/10 text-white/70 border-white/10 hover:bg-white/20"
      }`}
    >
      {tab === "Matches Received"
        ? `${tab} (${matchData.received.length})`
        : tab}
    </button>
  ))}
</div>






      {/* Random Match Button */}
      {activeTab === 0 && (
        <div className="text-center mb-6 z-10 relative">
          <motion.button
            whileTap={{ scale: 0.92 }}
            whileHover={{ scale: 1.03 }}
            onClick={makeMatch}
            disabled={loading}
            className="bg-gradient-to-r from-fuchsia-500 to-pink-500 hover:from-fuchsia-600 hover:to-pink-600 text-white font-semibold py-2 px-6 rounded-full shadow-lg transition-all duration-200 disabled:opacity-50"
          >
            {loading ? "Matching..." : "Make a Random Match"}
          </motion.button>
          {message && <p className="text-sm text-white/80 mt-2">{message}</p>}

          {/* Animated Card Reveal */}

<AnimatePresence>
  {newRandomMatch && (
    <motion.div
      key="match-card"
      initial={{ opacity: 0, y: 80, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 80, scale: 0.8 }}
      transition={{
        duration: 0.5,
        type: "spring",
        stiffness: 120,
        damping: 20,
      }}
      className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95 }}
        transition={{ duration:9 }}
         className="fixed inset-0 z-50 flex items-center justify-center bg-transparent p-4 pointer-events-none"
      >
        <PixelCard variant="gold"autoReveal className="w-full max-w-xs relative">
          <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center text-white z-20">
           <img
  src={newRandomMatch.photos?.[0]?.base64 || newRandomMatch.photos?.[0]?.url || ""}
  alt={newRandomMatch.name}
  className="w-24 h-24 rounded-full border-4 border-white object-cover mb-4"
/>

            <h2 className="text-lg font-bold">
              {newRandomMatch.name}, {newRandomMatch.age}
            </h2>
            <p className="text-white/80 mt-2 text-sm">{newRandomMatch.bio}</p>
            <p className="mt-4 text-green-300 text-sm">
              🎉 You sent a match to {newRandomMatch.name}
            </p>
          </div>

          <button
            onClick={() => setNewRandomMatch(null)}
            className="absolute top-2 right-2 z-30 text-white bg-black/40 hover:bg-black/60 p-1 rounded-full"
          >
            ✖
          </button>
        </PixelCard>
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>



        </div>
      )}

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto z-10 relative">
        {getData().map((user) => (
          <div
  key={user.id}
  className={`bg-white/10 backdrop-blur-xl rounded-2xl p-4 flex items-center gap-4 border border-white/20 shadow-xl relative cursor-pointer transition hover:scale-[1.02] ${
    activeTab === 3 && user.confirmed ? "hover:ring-2 hover:ring-green-400" : ""
  }`}
 onClick={() => {
  if (activeTab === 3 && user.confirmed ? "ring-2 ring-green-400" : "") {
    navigate(`/chat?user=${user.id}`);
  } else if (activeTab !== 1) {
    setShowProfile(user); // 🔒 prevent opening modal on "Matches Received"
  }
}}
>
            <img
              src={user.images?.[0]}
              alt={user.name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-white/30 cursor-pointer"
              // onClick={() => setShowProfile(user)}
            />
            <div className="flex-1">
              <h2 className="text-lg font-bold text-white drop-shadow">
                {user.name}, {user.age}
              </h2>
              <p className="text-xs text-white/70 mt-1">{user.bio}</p>

              {activeTab === 1 && (
                <div className="mt-2 flex gap-2">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    whileHover={{ scale: 1.03 }}
                    onClick={() => confirmMatch(user.id)}
                    className="bg-white/20 backdrop-blur-sm border border-green-400 text-white px-3 py-1 text-xs rounded-full font-medium flex items-center gap-1 hover:bg-green-500/60 transition"
                  >
                    <FaHeart /> Match
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    whileHover={{ scale: 1.03 }}
                    onClick={() => rejectMatch(user.id)}
                    className="bg-white/20 backdrop-blur-sm border border-red-400 text-white px-3 py-1 text-xs rounded-full font-medium flex items-center gap-1 hover:bg-red-500/60 transition"
                  >
                    <FaTimes /> Nope
                  </motion.button>
                </div>
              )}

            {activeTab === 3 && user.confirmed && (
  <p
    onClick={() => navigate(`/chat?user=${user.id}`)}
    className="text-green-400 text-xs mt-2 flex items-center gap-1 "
    title={`Chat with ${user.name}`}
  >
    <FaUserCheck /> Chat with {user.name}
  </p>
)}
            </div>
          </div>
        ))}
      </div>

      {/* Profile Modal */}
      {showProfile && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 max-w-md w-full relative text-gray-800">
            <button
              className="absolute top-2 right-2 text-gray-600 hover:text-pink-500"
              onClick={() => setShowProfile(null)}
            >
              ✖
            </button>
            <img
              src={showProfile.images?.[0]}
              alt={showProfile.name}
              className="w-32 h-32 rounded-full mx-auto mb-4 border-4 border-pink-400 object-cover"
            />
            <h2 className="text-xl font-bold text-center mb-1 text-pink-600">
              {showProfile.name}, {showProfile.age}
            </h2>
            <p className="text-center text-gray-600">{showProfile.bio}</p>
          </div>
        </div>
      )}
    </div>
  );
}
