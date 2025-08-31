import { useEffect, useState } from "react";
import { FaUserCheck, FaHeart, FaTimes, FaRandom } from "react-icons/fa";
import Confetti from "react-confetti";
import { useWindowSize } from "@react-hook/window-size";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axiosInstance, { fetchProfile } from "../utils/axios";
import ProfileModal from "../components/ProfileModal";

const tabs = ["Random Match", "Matches Received", "Matches Sent", "Match History"];

export default function Random() {
  const [showGenderPopup, setShowGenderPopup] = useState(false);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [matchData, setMatchData] = useState({ received: [], sent: [], history: [] });
  const [currentUser, setCurrentUser] = useState(null);
  const [message, setMessage] = useState("");
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [newRandomMatch, setNewRandomMatch] = useState(null);
  const [width, height] = useWindowSize();

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await fetchProfile();
        if (!data.gender || typeof data.gender !== "string" || !data.gender.trim()) {
          setShowGenderPopup(true);
          setLoading(false);
        } else {
          setShowGenderPopup(false);
          setCurrentUser(data);
        }
      } catch {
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
          axiosInstance.get("actions/randomMatches"),
        ]);

        const transformProfile = (p) => ({
          id: p.id,
          name: p.name,
          age: p.age,
          bio: p.about || "",
          confirmed: true,
          images: p.photos?.map((photo) => photo.base64 || photo.url) || [],
        });

        setMatchData({
          received: receivedRes.data.content.map(transformProfile),
          sent: sentRes.data.content.map(transformProfile),
          history: historyRes.data.content.map(transformProfile),
        });

        localStorage.setItem(
          "matchData",
          JSON.stringify({
            received: receivedRes.data.content.map(transformProfile),
            sent: sentRes.data.content.map(transformProfile),
            history: historyRes.data.content.map(transformProfile),
          })
        );
      } catch {
        setMessage("⚠️ Failed to load matches. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    const local = localStorage.getItem("matchData");
    if (local) setMatchData(JSON.parse(local));
    fetchMatchData();
  }, []);

  const fetchRandomProfile = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get("/api/random-profile");
      if (res.data) {
        setNewRandomMatch(res.data);
        setSelectedProfile(res.data);
      } else {
        setNewRandomMatch(null);
        setMessage("💭 No random profiles available. Try again later!");
      }
    } catch {
      setMessage("⚠️ Failed to fetch random match.");
    } finally {
      setLoading(false);
    }
  };

  const confirmMatch = async (id) => {
    if (!window.confirm("✅ Do you really want to accept this match?")) return;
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
    } catch {
      setMessage("❌ Failed to confirm match.");
    }
  };

  const rejectMatch = async (id) => {
    if (!window.confirm("❌ Are you sure you want to decline this match?")) return;
    try {
      await axiosInstance.post(`/actions/match/${id}/reject`);
      const updated = { ...matchData, received: matchData.received.filter((p) => p.id !== id) };
      setMatchData(updated);
      localStorage.setItem("matchData", JSON.stringify(updated));
      setMessage("❌ Match declined.");
    } catch {
      setMessage("❌ Failed to reject match.");
    }
  };

  const getData = () => {
    if (activeTab === 0 && newRandomMatch) return [newRandomMatch];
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
            className={`flex-1 h-16 rounded-xl text-[13px] sm:text-sm font-semibold px-2 py-2 text-center border ${
              activeTab === i
                ? "bg-pink-500 text-white border-pink-500 shadow-lg"
                : "bg-white/10 text-white/70 border-white/10 hover:bg-white/20"
            }`}
          >
            {tab === "Matches Received" ? `${tab} (${matchData.received.length})` : tab}
          </button>
        ))}
      </div>

      {/* 🎲 Random Match Button */}
      {activeTab === 0 && (
        <div className="flex justify-center mb-6">
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
            onClick={fetchRandomProfile}
            className="flex items-center gap-2 bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-full font-semibold shadow-lg transition"
          >
            <FaRandom /> Get Random Match
          </motion.button>
        </div>
      )}

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto z-10 relative">
        {getData().length === 0 && (
          <p className="text-center text-white/70 col-span-full">
            💭 No profiles available right now. Please try again later!
          </p>
        )}

        {getData().map((user) => (
          <div
            key={user.id}
            className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 flex items-center gap-4 border border-white/20 shadow-xl relative cursor-pointer hover:scale-[1.02] transition"
            onClick={() => {
              if (activeTab === 3 && user.confirmed) {
                navigate(`/chat?user=${user.id}`);
              } else if (activeTab !== 1) {
                setSelectedProfile(user);
              }
            }}
          >
            <img
              src={user.images?.[0]}
              alt={user.name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-white/30"
            />
            <div className="flex-1">
              <h2 className="text-lg font-bold text-white">
                {user.name}, {user.age}
              </h2>
              <p className="text-xs text-white/70 mt-1">{user.bio}</p>

              {activeTab === 1 && (
                <div className="mt-2 flex gap-2">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    whileHover={{ scale: 1.03 }}
                    onClick={() => confirmMatch(user.id)}
                    className="bg-white/20 border border-green-400 text-white px-3 py-1 text-xs rounded-full flex items-center gap-1 hover:bg-green-500/60 transition"
                  >
                    <FaHeart /> Match
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    whileHover={{ scale: 1.03 }}
                    onClick={() => rejectMatch(user.id)}
                    className="bg-white/20 border border-red-400 text-white px-3 py-1 text-xs rounded-full flex items-center gap-1 hover:bg-red-500/60 transition"
                  >
                    <FaTimes /> Nope
                  </motion.button>
                </div>
              )}

              {activeTab === 3 && user.confirmed && (
                <p
                  onClick={() => navigate(`/chat?user=${user.id}`)}
                  className="text-green-400 text-xs mt-2 flex items-center gap-1 cursor-pointer"
                >
                  <FaUserCheck /> Chat with {user.name}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ✅ Profile Modal */}
      {selectedProfile && (
        <ProfileModal
          profile={selectedProfile}
          onClose={() => setSelectedProfile(null)}
        />
      )}
    </div>
  );
}
