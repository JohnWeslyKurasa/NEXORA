
import { motion } from "framer-motion";
import { FiX } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { auth, provider } from "../utils/firebase";
import { signInWithPopup } from "firebase/auth";
import api from "../utils/axios";
function LoginModel({ onClose ,setUser}) {
    const handleGoogleLogin = async ()=>{
        try {
            const result = await signInWithPopup(auth, provider);
            const token = await result.user.getIdToken();

            const response = await api.post("/api/auth/login", { token });
            setUser(response?.data?.user)
            onClose();
            console.log(response.data) 
        } catch (error) {
            console.log(error);
        }
    } 
  return (
    <div
      className="
        fixed inset-0 z-50
        flex items-center justify-center
        bg-black/40
        backdrop-blur-md
        px-4
      "
    >
      {/* Modal Container */}
      <div
        className="
          relative w-full max-w-sm
          bg-[#0A0A0A]/80
          backdrop-blur-2xl
          border border-white/10
          rounded-2xl
          overflow-hidden
          shadow-[0_8px_32px_rgba(0,0,0,0.25)]
        "
      >
        {/* Background Gradient */}
        <div
          className="
            absolute inset-0
            bg-gradient-to-br
            from-white/[0.08]
            via-transparent
            to-transparent
            pointer-events-none
          "
        />

        {/* Modal Content */}
        <div className="relative p-7">

          {/* Close Button */}
          <button
            onClick={onClose}
            className="
              absolute top-4 right-4
              text-white/30
              hover:text-white
              transition-colors
              cursor-pointer
            "
          >
            <FiX size={16} />
          </button>

          {/* Heading */}
          <h2 className="text-lg font-bold text-center mb-2 text-white">
            Sign In to{" "}
            <span className="font-extrabold tracking-tight text-white">
              NEXORA
            </span>
          </h2>

          {/* Description */}
          <p className="text-white/45 text-center text-xs">
            Continue your AI interview journey
          </p>

          {/* Google Login Button */}
          <div className="mt-7">
            <motion.button
            onClick={handleGoogleLogin}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="
                w-full
                flex items-center justify-center gap-3
                py-3
                rounded-xl
                border border-white/15
                bg-white/10
                backdrop-blur-md
                hover:border-white/25
                hover:bg-white/[0.14]
                shadow-inner
                transition-all
                text-white
                font-medium
                text-sm
                cursor-pointer
              "
            >
              <FcGoogle size={18} />
              <span>Continue with Google</span>
            </motion.button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default LoginModel;
