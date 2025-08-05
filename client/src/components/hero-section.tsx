import { ArrowRight, Download, Github, Linkedin, MessageCircle, Mail, Sparkles, Zap, Star } from "lucide-react";
import { PERSONAL_INFO } from "@/lib/constants";
import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useState } from "react";

export default function HeroSection() {
  const [text, setText] = useState("");
  const fullText = PERSONAL_INFO.title;
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 300], [0, -100]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);

  useEffect(() => {
    let index = 0;
    const timer = setInterval(() => {
      if (index <= fullText.length) {
        setText(fullText.slice(0, index));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 100);
    return () => clearInterval(timer);
  }, [fullText]);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="home" className="min-h-screen gradient-bg flex items-center justify-center text-white relative overflow-hidden pt-24">
      {/* Animated Background Elements */}
      <motion.div 
        className="absolute top-20 left-10 text-white/10"
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      >
        <Sparkles size={60} />
      </motion.div>
      
      <motion.div 
        className="absolute top-40 right-20 text-white/10 floating-element"
        animate={{ y: [-10, 10, -10] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <Zap size={40} />
      </motion.div>
      
      <motion.div 
        className="absolute bottom-40 left-20 text-white/10"
        animate={{ rotate: -360 }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
      >
        <Star size={50} />
      </motion.div>

      {/* Background Image with Parallax */}
      <motion.div 
        className="absolute inset-0 opacity-10"
        style={{ y }}
      >
        <img 
          src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080" 
          alt="Professional developer workspace" 
          className="w-full h-full object-cover"
        />
      </motion.div>
      
      <div className="container mx-auto px-6 text-center relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Profile Image with Enhanced Animation */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ 
              duration: 0.8, 
              type: "spring",
              stiffness: 100,
              damping: 10
            }}
            whileHover={{ 
              scale: 1.1,
              rotate: 5,
              transition: { duration: 0.3 }
            }}
            className="relative inline-block mb-8"
          >
            <motion.img 
              src={PERSONAL_INFO.avatar} 
              alt={PERSONAL_INFO.name} 
              className="w-32 h-32 rounded-full border-4 border-white/20 shadow-2xl relative z-10"
            />
            <motion.div
              className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400 to-cyan-400 opacity-20"
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
          
          {/* Enhanced Title with Staggered Animation */}
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
          >
            Hi, I'm{" "}
            <motion.span 
              className="text-cyan-300 relative inline-block"
              whileHover={{ 
                scale: 1.05,
                transition: { duration: 0.2 }
              }}
            >
              {PERSONAL_INFO.name}
              <motion.div
                className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-cyan-300 to-blue-300 rounded"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 1 }}
              />
            </motion.span>
          </motion.h1>

          {/* Typewriter Effect for Title */}
          <motion.h2 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="text-xl md:text-2xl font-light mb-8 text-white/90 min-h-[2rem]"
          >
            <span className="typewriter">{text}</span>
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="ml-1"
            >
              |
            </motion.span>
          </motion.h2>

          {/* Enhanced Description */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="text-lg md:text-xl mb-12 text-white/80 max-w-2xl mx-auto leading-relaxed"
          >
            Passionate developer exploring cutting-edge technologies in{" "}
            <motion.span 
              className="text-cyan-300 font-semibold"
              whileHover={{ scale: 1.05 }}
            >
              AI
            </motion.span>
            ,{" "}
            <motion.span 
              className="text-blue-300 font-semibold"
              whileHover={{ scale: 1.05 }}
            >
              web development
            </motion.span>
            , and{" "}
            <motion.span 
              className="text-purple-300 font-semibold"
              whileHover={{ scale: 1.05 }}
            >
              data science
            </motion.span>
            . Currently building innovative solutions and gaining real-world experience through internships.
          </motion.p>
          
          {/* Enhanced Buttons */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
          >
            <motion.button 
              onClick={() => scrollToSection("projects")}
              className="btn-primary group magnetic"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ArrowRight className="mr-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              View My Work
            </motion.button>
            <motion.button 
              onClick={() => scrollToSection("contact")}
              className="btn-secondary group magnetic"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Mail className="mr-2 h-5 w-5" />
              Get In Touch
            </motion.button>
          </motion.div>
          
          {/* Enhanced Social Links */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.1 }}
            className="flex justify-center space-x-6 pb-8"
          >
            {[
              { icon: Github, href: PERSONAL_INFO.github, label: "GitHub" },
              { icon: Linkedin, href: PERSONAL_INFO.linkedin, label: "LinkedIn" },
              { icon: MessageCircle, href: PERSONAL_INFO.whatsapp, label: "WhatsApp" },
              { icon: Mail, href: `mailto:${PERSONAL_INFO.email}`, label: "Email" }
            ].map((social, index) => {
              const Icon = social.icon;
              return (
                <motion.a 
                  key={social.label}
                  href={social.href} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-white/70 hover:text-white transition-colors duration-300 relative group"
                  whileHover={{ 
                    scale: 1.2,
                    rotate: 5,
                    transition: { duration: 0.2 }
                  }}
                  whileTap={{ scale: 0.9 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 1.2 + (index * 0.1) }}
                >
                  <Icon className="h-6 w-6" />
                  <motion.div
                    className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    initial={{ y: 10 }}
                    whileHover={{ y: 0 }}
                  >
                    {social.label}
                  </motion.div>
                </motion.a>
              );
            })}
          </motion.div>

          {/* Scroll Indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.5 }}
            className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          >
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center"
            >
              <motion.div
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-1 h-3 bg-white/60 rounded-full mt-2"
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
