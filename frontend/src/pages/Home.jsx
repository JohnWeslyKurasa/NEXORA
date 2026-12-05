
import { useState } from "react"
import { motion } from "framer-motion"
import { GiArtificialHive } from "react-icons/gi"
import {FaArrowRight} from "react-icons/fa6"
import LoginModel from "../components/LoginModel"
import dashboard from "../assets/Screenshot 2026-12-05 115634.png"

import {
  FiFileText,
  FiMic,
  FiBarChart2,
  FiMap
} from "react-icons/fi";
function Home({ setUser }) {
    const [showLogin,setShowLogin] = useState(false)
return(
    <div className='bg-white text-[#0A0A0A] font-sans min-h-screen overflow-x-hidden'>

        {/* navbar */}

        <motion.nav
        initial={{y :- 60,opacity:0}}
        animate={{y:0, opacity:1}}
        transition={{duration:0.5 ,ease:"easeOut"}} 
        className='fixed top-0 left-0 right-0 z-50 h-[52px] flex items-center justify-between px-5 bg-white/70 backdrop-blur-xl border-b border-black/5'>
            <div className='flex items-center gap-2'>



                <div className='w-7 h-7 rounded-lg flex items-center justify-center shadow-[0_4px_14px_rgba(0,0,0,0.18)] bg-black'>
                    <GiArtificialHive size={15} color='white' />
                </div>
                <span className='font-extrabold text-base tracking-tight text-[#0A0A0A]'>NEXORA</span>
            </div>

            <motion.button
                onClick={()=>setShowLogin(true)}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    className="
                        bg-[#0A0A0A]/80
                        backdrop-blur-2xl
                        text-white
                        font-semibold
                        border border-white/10
                        rounded-md
                        px-3 py-1.5
                        text-xs
                        cursor-pointer
                        transition-all
                        hover:border-white/20
                        shadow-[0_8px_24px_rgba(0,0,0,0.25)]
                        flex items-center gap-2
                    "
                    >
                    Log In
                    <FaArrowRight />
                    </motion.button>
        

        </motion.nav>

        {/* main area */}
        <section className='relative pt-20 pb-14 overflow-hidden bg-[#F8F9FA]'>

        {/* Background glow */}
            <div
            className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2
            bg-black/[0.04] blur-[90px]
            w-[600px] h-[600px] rounded-full
            pointer-events-none"
            />

                <div className="max-w-4xl mx-auto px-6 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.05 }}
                    className="inline-flex items-center px-3 py-1.5 rounded-full border
                    border-black/15 bg-black/5 text-black/70 text-xs font-medium mb-4"
                >
                    Multi-Agent Interview Platform
                </motion.div>

                <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.12 }}
                className="text-3xl md:text-5xl font-extrabold leading-[1.1]
                tracking-tight mb-4 text-[#0A0A0A]
                [text-shadow:0_4px_24px_rgba(0,0,0,0.17)]"
                >
                Job Interviews<br />
                <span className="text-black/30">
                    {" "}Don't Have to Suck
                </span>
                <br />
                Anymore!
                </motion.h1>

                <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.2 }}
                className="text-black/45 text-sm leading-relaxed max-w-md mx-auto mb-6 [text-shadow:0_2px_10px_rgba(0,0,0,0.06)]"
                >
                NEXORA is an innovative AI-powered interview preparation
                platform designed to help job seekers excel in their interviews.
                </motion.p>

                <motion.div
                nitial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.28 }}>
                        <div className="flex justify-center">
  <motion.button
    onClick={() => setShowLogin(true)}
    whileHover={{
      scale: 1.05,
      boxShadow: "0 0 36px rgba(0,0,0,0.18)"
    }}
    whileTap={{ scale: 0.97 }}
    className="relative flex items-center justify-center gap-2 overflow-hidden
    backdrop-blur-2xl bg-[#0A0A0A]/80 text-white font-bold
    px-5 py-2.5 rounded-lg text-xs cursor-pointer
    border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.3)]
    transition-all hover:border-white/20"
  >
    <span className="relative z-10 flex items-center gap-2">
      Get Started For Free
      <FaArrowRight />
    </span>

    <span className="absolute inset-0 bg-gradient-to-br from-white/[0.1] via-transparent to-transparent pointer-events-none rounded-lg" />
  </motion.button>
</div>
                </motion.div>

            </div>


            <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -10, scale: 1.02 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-10 rounded-lg overflow-hidden
            shadow-[0_0_60px_rgba(0,0,0,0.06)]
            max-w-2xl mx-auto"
            >
            <img
                src={dashboard}
                alt="dashboard img"
                className="w-full h-auto object-cover block"
            />
            </motion.div>


        </section>

        
        {/* Agents */}
        <section className="py-16 bg-[#F8F9FA]">
        <div className="max-w-5xl mx-auto px-6">
            <div className="text-center mb-10">

            <div className="inline-flex items-center px-3 py-1.5 rounded-full border border-black/15 bg-black/5 text-black/70 text-xs font-medium mb-4">
                AI Powered Agents
            </div>

            
            <h2
            className="text-2xl md:text-4xl font-extrabold tracking-tight text-[#0A0A0A] [text-shadow:0_2px_10px_rgba(0,0,0,0.1)]"
            >
            Specialized Agents For
            <br />
            <span className="text-black/30">
                Every Interview Stage
            </span>
            </h2>

            <p className="text-black/45 text-sm md:text-base leading-relaxed max-w-2xl mx-auto">
                Discover intelligent AI-powered agents designed to help you
                practice interviews, improve your skills, and build confidence.
            </p>

            </div>


            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">

            {[
                {
                icon: <FiFileText />,
                title: "Resume Agent",
                desc: "Create ATS-friendly resumes, improve profile strength and maximize interview opportunities.",
                },
                {
                icon: <FiMic />,
                title: "Interview Agent",
                desc: "Conduct realistic HR, Technical and Coding interviews with AI-powered simulations.",
                },
                {
                icon: <FiBarChart2 />,
                title: "Feedback Agent",
                desc: "Get detailed answer analysis, scoring reports and improvement recommendations.",
                },
                {
                icon: <FiMap />,
                title: "Roadmap Agent",
                desc: "Generate personalized learning roadmaps based on your performance.",
                },
            ].map((agent, index) => (
                <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="p-6 rounded-2xl border border-black/10 bg-white shadow-sm hover:shadow-md transition-all"
                >
                <div className="w-11 h-11 rounded-xl bg-black/5 flex items-center justify-center text-xl text-black mb-5">
                    {agent.icon}
                </div>

                <h3 className="text-lg font-bold text-[#0A0A0A] mb-2">
                    {agent.title}
                </h3>

                <p className="text-sm text-black/50 leading-relaxed">
                    {agent.desc}
                </p>
                </motion.div>
            ))}

            </div>


        </div>
        </section>

        

        {showLogin && <LoginModel onClose={() => setShowLogin(false)} setUser={setUser} />}

            <footer className="border-t border-black/10 py-6 text-center">

            <div className="flex items-center justify-center gap-2 mb-1.5">
                <div className="w-5 h-5 rounded-md bg-[#0A0A0A] flex items-center justify-center">
                <GiArtificialHive size={11} color="white" />
                </div>

                <span className="font-bold text-xs text-[#0A0A0A]/70">
                NEXORA
                </span>
            </div>

            <div className="text-black/30 text-xs">
                © {new Date().getFullYear()} NEXORA. All rights reserved.
            </div>

            </footer>


    </div>
  )
}

export default Home;
