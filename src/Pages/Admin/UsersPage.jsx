import { useState, useEffect, useCallback } from "react";
import { fetchUsersWithSearch, banUser, unbanUser } from "../../api/admin";
import Loading from "../../components/Loading";
import MaintenanceToggle from "../../components/MaintenanceToggle";
import CountUp from "../../components/bits/CountUp";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

const ITEMS_PER_PAGE = 8;

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterGender, setFilterGender] = useState("all");

  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [totals, setTotals] = useState({
    totalUsers: 0,
    banned: 0,
    male: 0,
    female: 0
  });

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchUsersWithSearch({
        query: debouncedSearch,
        gender: filterGender,
        status: filterStatus,
        page,
        size: ITEMS_PER_PAGE
      });

      let userList = [...data.content];

      // Optional client-side sort
      userList.sort((a, b) => {
        if (sortBy === "name") return (a.name || "").localeCompare(b.name || "");
        if (sortBy === "age") return a.age - b.age;
        if (sortBy === "status") return (a.isBanned ? 1 : 0) - (b.isBanned ? 1 : 0);
        return 0;
      });

      setUsers(userList);
      setTotalPages(data.totalPages || 1);

      // Update totals from the API (or calculate from content if API returns full counts)
      const totalUsers = data.totalElements || data.totalUsers || userList.length;
      const bannedCount = data.totalBanned ?? userList.filter(u => u.isBanned).length;
      const maleCount = userList.filter(u => u.gender === "Male").length;
      const femaleCount = userList.filter(u => u.gender === "Female").length;

      setTotals({
        totalUsers,
        banned: bannedCount,
        male: maleCount,
        female: femaleCount
      });

    } catch {
      setUsers([]);
      setTotals({ totalUsers: 0, banned: 0, male: 0, female: 0 });
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filterGender, filterStatus, page, sortBy]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleBan = async (user) => {
    try {
      await banUser(user.id);
      loadUsers();
    } catch {
      // handled by the axios interceptor
    }
  };

  const handleUnban = async (user) => {
    try {
      await unbanUser(user.id);
      loadUsers();
    } catch {
      // handled by the axios interceptor
    }
  };

  const selectCls =
    "focus-ring min-h-11 rounded-xl border border-line bg-surface px-3 text-sm text-white outline-none cursor-pointer";

  return (
    <div className="space-y-5">
      <MaintenanceToggle />

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total users", value: totals.totalUsers, color: "text-white" },
          { label: "Banned", value: totals.banned, color: "text-pink-400" },
          { label: "Male", value: totals.male, color: "text-sky-300" },
          { label: "Female", value: totals.female, color: "text-pink-300" },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-line bg-surface p-4">
            <p className={`text-2xl font-extrabold ${item.color}`}>
              <CountUp to={Number(item.value) || 0} />
            </p>
            <p className="text-xs text-white/50">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-white/40" aria-hidden />
          <label htmlFor="admin-search" className="sr-only">Search by name</label>
          <input
            id="admin-search"
            type="search"
            placeholder="Search by name"
            className="w-full rounded-2xl border border-line bg-surface py-3 pl-10 pr-4 text-base text-white placeholder:text-white/35 outline-none focus:border-pink-400/60"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          <select aria-label="Status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className={selectCls}>
            <option value="all">All status</option>
            <option value="active">Active</option>
            <option value="banned">Banned</option>
          </select>
          <select aria-label="Gender" value={filterGender} onChange={(e) => setFilterGender(e.target.value)} className={selectCls}>
            <option value="all">All genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
          <select aria-label="Sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={selectCls}>
            <option value="name">Sort: Name</option>
            <option value="age">Sort: Age</option>
            <option value="status">Sort: Status</option>
          </select>
        </div>
      </div>

      {/* Users */}
      {loading ? (
        <Loading label="Loading users" />
      ) : users.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-white/12 py-10 text-center text-sm text-white/55">No users found.</p>
      ) : (
        <ul className="space-y-2.5">
          {users.map((user) => (
            <li key={user.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
              <img
                src={user?.photos?.[0]?.base64 || "/default-profile.png"}
                alt=""
                className="h-14 w-14 shrink-0 rounded-full object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-semibold">
                  <span className="truncate">{user.name}</span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      user.isBanned ? "bg-pink-500/15 text-pink-300" : "bg-emerald-400/15 text-emerald-300"
                    }`}
                  >
                    {user.isBanned ? "Banned" : "Active"}
                  </span>
                </p>
                <p className="truncate text-xs text-white/50">
                  {user.age} · {user.gender}
                </p>
                <p className="truncate text-xs text-white/40">{user.email}</p>
              </div>
              <button
                onClick={() => (user.isBanned ? handleUnban(user) : handleBan(user))}
                className={`focus-ring min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold cursor-pointer ${
                  user.isBanned
                    ? "bg-emerald-400/15 text-emerald-300 hover:bg-emerald-400/25"
                    : "bg-pink-500/15 text-pink-300 hover:bg-pink-500/25"
                }`}
              >
                {user.isBanned ? "Unban" : "Ban"}
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            aria-label="Previous page"
            className="focus-ring flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.06] disabled:opacity-30 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <span className="text-sm text-white/60">
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            aria-label="Next page"
            className="focus-ring flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.06] disabled:opacity-30 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
