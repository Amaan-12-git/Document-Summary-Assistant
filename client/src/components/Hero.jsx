import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const Hero = () => {
  const [loggedIn, setLoggedIn] = React.useState(false);

  React.useEffect(() => {
    fetch(
      "https://document-summary-assistant-dia1.onrender.com/api/check-auth",
      {
        method: "GET",
        credentials: "include",
      }
    )
      .then((res) => res.json())
      .then((data) => {
        console.log("Auth check response:", data);
        setLoggedIn(data.loggedIn);
      })
      .catch((err) => console.error("Auth check failed:", err));
  }, []);

  return (
    <section className="w-full h-[90vh] flex justify-center items-center px-6 bg-gray-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 opacity-90" />

      <div className="relative text-center max-w-3xl z-10">
        <motion.h1
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-4xl md:text-6xl font-extrabold text-gray-200 mb-6 leading-tight"
        >
          Welcome to{" "}
          <span className="text-blue-400 drop-shadow-sm">SummarizeX!</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="text-lg md:text-xl text-gray-300 mb-8"
        >
          Save time with{" "}
          <span className="font-semibold text-blue-400">SummarizeX</span> —
          instantly transform{" "}
          <span className="font-semibold text-gray-100">
            long documents, PDFs, and images
          </span>{" "}
          into{" "}
          <span className="font-semibold text-blue-400">
            clear, concise summaries
          </span>
          . Understand key ideas faster with options for{" "}
          <span className="font-semibold text-gray-100">
            short, medium, or long summaries
          </span>
          , and focus only on what truly matters.
        </motion.p>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <Link to={loggedIn ? "/dashboard" : "/signup"}>
            <button className="px-8 py-3 bg-gradient-to-r from-gray-800 to-gray-700 text-gray-200 font-semibold text-lg rounded-2xl shadow-md hover:from-blue-600 hover:to-blue-700 hover:text-white hover:shadow-lg transition duration-300">
              {loggedIn ? "Go to Dashboard" : "Get Started"}
            </button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
