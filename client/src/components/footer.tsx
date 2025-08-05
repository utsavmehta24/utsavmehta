import { Mail, Phone, MapPin, Github, Linkedin, MessageCircle, Heart, ArrowUp } from "lucide-react";
import { PERSONAL_INFO } from "@/lib/constants";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const quickLinks = [
    { id: "about", label: "About", icon: "👨‍💻" },
    { id: "skills", label: "Skills", icon: "⚡" },
    { id: "projects", label: "Projects", icon: "🚀" },
    { id: "contact", label: "Contact", icon: "📧" }
  ];

  const socialLinks = [
    { icon: Github, href: PERSONAL_INFO.github, label: "GitHub", color: "hover:text-gray-400" },
    { icon: Linkedin, href: PERSONAL_INFO.linkedin, label: "LinkedIn", color: "hover:text-blue-400" },
    { icon: MessageCircle, href: PERSONAL_INFO.whatsapp, label: "WhatsApp", color: "hover:text-green-400" },
    { icon: Mail, href: `mailto:${PERSONAL_INFO.email}`, label: "Email", color: "hover:text-red-400" }
  ];

  return (
    <footer className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative overflow-hidden">
      {/* Background decorative elements */}
      <motion.div 
        className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-cyan-500 to-purple-500"
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : {}}
        transition={{ duration: 1, delay: 0.2 }}
      />
      
      <motion.div 
        className="absolute top-20 right-20 w-32 h-32 bg-blue-500/10 rounded-full"
        animate={{ 
          scale: [1, 1.2, 1],
          rotate: [0, 180, 360]
        }}
        transition={{ 
          duration: 15, 
          repeat: Infinity, 
          ease: "linear" 
        }}
      />
      
      <motion.div 
        className="absolute bottom-20 left-20 w-24 h-24 bg-cyan-500/10 rounded-full"
        animate={{ 
          scale: [1, 1.3, 1],
          y: [0, -20, 0]
        }}
        transition={{ 
          duration: 10, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
      />

      <div className="container mx-auto px-6 py-16 relative z-10">
        <div className="max-w-6xl mx-auto">
          {/* Main Footer Content */}
          <div ref={ref} className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {/* About Column */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-2"
            >
              <motion.h3 
                className="text-2xl font-bold mb-4 bg-gradient-to-r from-white to-cyan-200 bg-clip-text text-transparent"
                whileHover={{ scale: 1.02 }}
              >
                {PERSONAL_INFO.name}
              </motion.h3>
              <p className="text-slate-300 leading-relaxed mb-6">
                B.E. Artificial Intelligence & Data Science student passionate about building innovative 
                technology solutions and exploring the frontiers of AI. Let's create something amazing together!
              </p>
              
              {/* Social Links */}
              <div className="flex space-x-4">
                {socialLinks.map((social, index) => {
                  const Icon = social.icon;
                  return (
                    <motion.a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 bg-slate-700 hover:bg-slate-600 rounded-lg flex items-center justify-center transition-all duration-300 group"
                      initial={{ opacity: 0, scale: 0 }}
                      animate={inView ? { opacity: 1, scale: 1 } : {}}
                      transition={{ duration: 0.5, delay: 0.3 + (index * 0.1) }}
                      whileHover={{ 
                        scale: 1.1,
                        rotate: 5,
                        transition: { duration: 0.2 }
                      }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Icon className="h-5 w-5 text-slate-300 group-hover:text-white transition-colors" />
                    </motion.a>
                  );
                })}
            </div>
            </motion.div>
            
            {/* Quick Links */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h3 className="text-xl font-semibold mb-6 text-white">Quick Links</h3>
              <ul className="space-y-3">
                {quickLinks.map((link, index) => (
                  <motion.li 
                    key={link.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={inView ? { opacity: 1, x: 0 } : {}}
                    transition={{ duration: 0.5, delay: 0.4 + (index * 0.1) }}
                  >
                    <motion.button
                      onClick={() => scrollToSection(link.id)}
                      className="text-slate-300 hover:text-white transition-colors flex items-center space-x-2 group"
                      whileHover={{ x: 5 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <span className="text-lg">{link.icon}</span>
                      <span className="capitalize">{link.label}</span>
                    </motion.button>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
            
            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <h3 className="text-xl font-semibold mb-6 text-white">Get In Touch</h3>
              <div className="space-y-4">
                <motion.div 
                  className="flex items-center space-x-3 group"
                  initial={{ opacity: 0, x: -20 }}
                  animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.5 }}
                  whileHover={{ x: 5 }}
                >
                  <Mail className="h-5 w-5 text-cyan-400" />
                  <a 
                    href={`mailto:${PERSONAL_INFO.email}`}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {PERSONAL_INFO.email}
                  </a>
                </motion.div>
                
                <motion.div 
                  className="flex items-center space-x-3 group"
                  initial={{ opacity: 0, x: -20 }}
                  animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.6 }}
                  whileHover={{ x: 5 }}
                >
                  <Phone className="h-5 w-5 text-green-400" />
                  <a 
                    href={`tel:${PERSONAL_INFO.phone}`}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {PERSONAL_INFO.phone}
                  </a>
                </motion.div>
                
                <motion.div 
                  className="flex items-center space-x-3 group"
                  initial={{ opacity: 0, x: -20 }}
                  animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.7 }}
                  whileHover={{ x: 5 }}
                >
                  <MapPin className="h-5 w-5 text-purple-400" />
                  <span className="text-slate-300">{PERSONAL_INFO.location}</span>
                </motion.div>
              </div>
            </motion.div>
          </div>
          
          {/* Bottom Section */}
          <motion.div 
            className="border-t border-slate-700 pt-8 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <motion.p 
                className="text-slate-300 flex items-center space-x-2"
                whileHover={{ scale: 1.02 }}
              >
                <span>© {currentYear} {PERSONAL_INFO.name}. All rights reserved.</span>
                <Heart className="h-4 w-4 text-red-400 animate-pulse" />
              </motion.p>
              
              <motion.p 
                className="text-slate-400 text-sm flex items-center space-x-2"
                whileHover={{ scale: 1.02 }}
              >
                <span>Built with passion using modern web technologies</span>
              </motion.p>
              
              <motion.button
                onClick={scrollToTop}
                className="flex items-center space-x-2 text-slate-300 hover:text-white transition-colors group"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span>Back to top</span>
                <ArrowUp className="h-4 w-4 group-hover:-translate-y-1 transition-transform" />
              </motion.button>
          </div>
          </motion.div>
        </div>
      </div>
    </footer>
  );
}
