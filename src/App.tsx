import { BrowserRouter, Routes, Route } from "react-router-dom";
import About from "./pages/About";
import Logout from "./pages/Logout";
import Home from "./pages/Home";
import Register from "./pages/Registration";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Statistic from "./pages/Statistics";
import EditProfile from "./pages/EditProfile";
import Mood from "./pages/MoodAdmin";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import AdminDashboard from "./pages/AdminDashboard";
import "./responsive.css";
import PlannerPage from "./pages/Planner";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/logout" element={<Logout />} />
          <Route path="/statistic" element={<Statistic/>}></Route>
          <Route path="/profile" element={<EditProfile />} />
          <Route path="/moods" element={<Mood />}></Route>
          <Route path="/admin-dashboard" element={<AdminDashboard/>}></Route>
          <Route path="/planner" element={<PlannerPage/>}></Route>
        </Route>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path='/login' element={<Login />} />
        <Route path='/forgot-password' element={<ForgotPassword />}></Route>
        <Route path='/reset-password' element={<ResetPassword />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
