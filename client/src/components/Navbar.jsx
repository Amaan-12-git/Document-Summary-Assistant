import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { AiOutlineMenu, AiOutlineClose } from "react-icons/ai";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const Navbar = () => {
  const [nav, setNav] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const navigate = useNavigate();

  const onChange = () => setNav(!nav);

  useEffect(() => {
    fetch(
      "https://document-summary-assistant-dia1.onrender.com/api/check-auth",
      {
        method: "GET",
        credentials: "include",
      }
    )
      .then((res) => res.json())
      .then((data) => setLoggedIn(data.loggedIn))
      .catch((err) => console.error("Auth check failed:", err));
  }, []);

  const handleLogout = () => {
    fetch("https://document-summary-assistant-dia1.onrender.com/api/logout/", {
      method: "POST",
      credentials: "include",
    }).then(() => {
      setLoggedIn(false);
      navigate("/");
      window.location.reload();
    });
  };

  return (
    <nav className="bg-gray-900 p-4 shadow-md">
      <div className="container md:mx-auto sm:mx-[3vw] mx-[1.5vw] flex justify-between items-center">
        <h2 className="z-50">
          <Link to="/" className="no-underline">
            <motion.span
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              whileHover={{
                scale: 1.1,
                color: "#3B82F6",
                textShadow: "0px 0px 8px #3B82F6",
              }}
              className="text-gray-200 text-2xl font-bold cursor-pointer"
            >
              SummarizeX
            </motion.span>
          </Link>
        </h2>

        <div className="hidden md:block space-x-6">
          <Link to="/" className="text-gray-200 hover:text-blue-400">
            Home
          </Link>
          <Link to="/about" className="text-gray-200 hover:text-blue-400">
            About
          </Link>
          <Link to="/contact" className="text-gray-200 hover:text-blue-400">
            Contact
          </Link>
          {loggedIn ? (
            <button
              onClick={handleLogout}
              className="ml-4 px-6 py-2 text-gray-200 font-semibold rounded-md border border-gray-700 bg-gradient-to-r from-gray-800 to-gray-700 hover:from-blue-600 hover:to-blue-700 transition duration-300"
            >
              Log out
            </button>
          ) : (
            <Link to="/signup">
              <button className="ml-4 px-6 py-2 text-gray-200 font-semibold rounded-md border border-gray-700 bg-gradient-to-r from-gray-800 to-gray-700 hover:from-blue-600 hover:to-blue-700 transition duration-300">
                Sign Up
              </button>
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div
          className="z-50 cursor-pointer text-gray-200 md:hidden hover:text-blue-400"
          onClick={onChange}
        >
          {nav ? <AiOutlineClose size={20} /> : <AiOutlineMenu size={20} />}
        </div>

        {/* Mobile Menu */}
        <div
          className={
            nav
              ? "fixed z-40 top-0 left-0 bg-gray-900 w-[100%] h-auto flex flex-col space-y-6 pt-20 md:hidden px-[6vw] pb-[2vh] ease-in-out duration-300"
              : "fixed top-[-100%]"
          }
        >
          <Link to="/" className="text-gray-200 hover:text-blue-400">
            Home
          </Link>
          <Link to="/about" className="text-gray-200 hover:text-blue-400">
            About
          </Link>
          <Link to="/contact" className="text-gray-200 hover:text-blue-400">
            Contact
          </Link>
          {loggedIn ? (
            <button
              onClick={handleLogout}
              className="w-[110px] px-6 py-2 text-gray-200 font-semibold rounded-md border border-gray-700 bg-gradient-to-r from-gray-800 to-gray-700 hover:from-blue-600 hover:to-blue-700 transition duration-300"
            >
              Log out
            </button>
          ) : (
            <Link to="/signup">
              <button className="w-[110px] px-6 py-2 text-gray-200 font-semibold rounded-md border border-gray-700 bg-gradient-to-r from-gray-800 to-gray-700 hover:from-blue-600 hover:to-blue-700 transition duration-300">
                Sign Up
              </button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
