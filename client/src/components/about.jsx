import React from "react";
import Navbar from "./Navbar";
import { motion } from "framer-motion";

const About = () => {
  return (
    <>
      <Navbar />
      <section className="w-full min-h-[92vh] bg-gray-900 text-gray-200 flex flex-col items-center justify-center px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl text-center"
        >
          <h1 className="text-4xl md:text-5xl font-extrabold mb-6 text-white">
            About <span className="text-blue-400">SummarizeX</span>
          </h1>

          <p className="text-lg md:text-xl text-gray-300 leading-relaxed mb-8">
            <span className="font-semibold text-white">SummarizeX</span> is your
            intelligent assistant for transforming{" "}
            <span className="font-semibold text-blue-400">
              long documents, PDFs, and images
            </span>{" "}
            into concise, meaningful summaries. Whether you’re a student, a
            professional, or a researcher, SummarizeX helps you focus on{" "}
            <span className="font-semibold text-white">what truly matters</span>{" "}
            without wasting time scrolling through endless text.
          </p>

          <div className="grid md:grid-cols-3 gap-6 mt-10">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-gray-800 p-6 rounded-2xl shadow-md"
            >
              <h3 className="text-xl font-semibold text-blue-400 mb-2">
                📄 Smart Summaries
              </h3>
              <p className="text-gray-300 text-sm">
                Automatically extract key ideas and generate short, medium, or
                long summaries tailored to your needs.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-gray-800 p-6 rounded-2xl shadow-md"
            >
              <h3 className="text-xl font-semibold text-blue-400 mb-2">
                ⚡ Fast & Accurate
              </h3>
              <p className="text-gray-300 text-sm">
                Powered by advanced AI and OCR technology, SummarizeX delivers
                precise results — even for scanned PDFs and images.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-gray-800 p-6 rounded-2xl shadow-md"
            >
              <h3 className="text-xl font-semibold text-blue-400 mb-2">
                🌍 Universal Access
              </h3>
              <p className="text-gray-300 text-sm">
                Works seamlessly across different file formats and languages,
                making it your go-to productivity tool.
              </p>
            </motion.div>
          </div>
        </motion.div>
      </section>
    </>
  );
};

export default About;
