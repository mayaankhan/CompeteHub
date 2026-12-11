import {
  FaThLarge,
  FaSearch,
  FaStar,
  FaBookmark,
  FaClipboardList,
  FaMedal,
  FaPlusCircle,
  FaListUl,
  FaTasks,
  FaChartBar,
} from "react-icons/fa";

export const navLinksByRole = {
  student: [
    { to: "/student/dashboard", label: "Dashboard", icon: FaThLarge },
    { to: "/student/browse", label: "Browse", icon: FaSearch },
    { to: "/student/recommended", label: "Recommended", icon: FaStar },
    { to: "/student/saved", label: "Saved", icon: FaBookmark },
    {
      to: "/student/registrations",
      label: "My Registrations",
      icon: FaClipboardList,
    },
    { to: "/student/achievements", label: "Achievements", icon: FaMedal },
  ],
  organizer: [
    { to: "/organizer/dashboard", label: "Dashboard", icon: FaThLarge },
    {
      to: "/organizer/submit",
      label: "Submit Competition",
      icon: FaPlusCircle,
    },
    { to: "/organizer/submissions", label: "My Submissions", icon: FaListUl },
  ],
  admin: [
    { to: "/admin/dashboard", label: "Dashboard", icon: FaChartBar },
    { to: "/admin/competitions", label: "Manage Competitions", icon: FaListUl },
    { to: "/admin/review", label: "Review Submissions", icon: FaTasks },
  ],
};
