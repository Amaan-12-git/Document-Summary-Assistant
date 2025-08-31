import React from "react";
import { FaGoogle } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";

const Signup = () => {
  const navigate = useNavigate();
  const [err, setErr] = React.useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();
  const [loading, setLoading] = React.useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await fetch(
        "https://document-summary-assistant-dia1.onrender.com/api/signup/create",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
          credentials: "include",
        }
      );

      if (!res.ok) throw new Error("Failed to signup");
      setErr(false);
      const result = await res.json();
      console.log("Signup successful:", result);

      navigate("/dashboard");
    } catch (error) {
      setErr(true);
      console.error("Error:", error);
    } finally {
      reset();
      setLoading(false);
    }
  };

  const responseGoogle = async (authResult) => {
    try {
      if (authResult && authResult.code) {
        const code = authResult.code;

        const res = await fetch(
          `https://document-summary-assistant-dia1.onrender.com/api/auth/google?code=${code}`,
          {
            method: "GET",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
          }
        );

        if (!res.ok) throw new Error("Google authentication failed");
        const result = await res.json();
        navigate("/dashboard");
      } else {
        console.error("No auth code received:", authResult);
      }
    } catch (err) {
      console.error("Google auth error:", err);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: responseGoogle,
    onError: (err) => {
      console.error("Google login failed:", err);
    },
    flow: "auth-code",
  });

  return (
    <div className="w-screen h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 flex justify-center items-center">
      <div className="bg-gray-800/80 backdrop-blur-md border border-gray-700 md:p-8 sm:p-6 p-4 rounded-2xl w-[90%] max-w-md shadow-xl">
        <h2 className="text-3xl font-bold text-gray-200 mb-2 text-center">
          Welcome!
        </h2>
        <p className="text-gray-400 text-center mb-6">Create an account</p>
        {err && (
          <p className="text-red-400 text-center text-sm mb-3">
            Account already exists
          </p>
        )}

        <form
          className="flex flex-col items-center gap-y-5 px-4 py-2 mb-4"
          onSubmit={handleSubmit(onSubmit)}
        >
          <input
            {...register("email", {
              required: { value: true, message: "This field is required!" },
            })}
            type="email"
            placeholder="Enter your email"
            className="bg-gray-700/60 w-[90%] px-4 py-2 rounded-full text-gray-200 placeholder-gray-400 outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.email && (
            <span className="text-red-400 text-xs">{errors.email.message}</span>
          )}

          <input
            {...register("pass", {
              required: true,
              minLength: { value: 8, message: "At least 8 characters long" },
            })}
            type="password"
            placeholder="Create a password"
            className="bg-gray-700/60 w-[90%] px-4 py-2 rounded-full text-gray-200 placeholder-gray-400 outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.pass && (
            <span className="text-red-400 text-xs">{errors.pass.message}</span>
          )}

          <button
            disabled={isSubmitting}
            className={`w-[90%] px-4 py-2 rounded-full font-bold transition duration-300 shadow-md ${
              isSubmitting
                ? "bg-gray-600 text-gray-300 cursor-not-allowed"
                : "bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-500 hover:to-blue-600"
            }`}
          >
            {isSubmitting ? "Loading..." : "Sign up"}
          </button>
        </form>

        <div className="flex items-center my-4">
          <hr className="flex-1 border-gray-700" />
          <span className="px-2 text-gray-500">OR</span>
          <hr className="flex-1 border-gray-700" />
        </div>

        <button
          onClick={googleLogin}
          className="w-full flex items-center gap-3 justify-center bg-gray-700/60 border border-gray-600 text-gray-200 rounded-full py-2 mb-3 hover:bg-gray-600/80 hover:text-white transition"
        >
          <FaGoogle />
          Continue with Google
        </button>

        <p className="text-gray-400 text-sm text-center mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-400 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
