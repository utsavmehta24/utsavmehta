import { Download, Award, BookOpen, Users, TrendingUp } from "lucide-react";
import { PERSONAL_INFO, CURRENT_EXPERIENCE } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";

export default function AboutSection() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  const handleResumeDownload = () => {
    const resumePath = '/attached_assets/Resume 5a_1754242529136.pdf';
    const link = document.createElement('a');
    link.href = resumePath;
    link.download = 'Utsav_Mehta_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const stats = [
    { icon: Award, value: PERSONAL_INFO.cgpa, label: "CGPA / 10", color: "text-blue-600", bgColor: "bg-blue-50" },
    { icon: BookOpen, value: "6+", label: "Projects", color: "text-green-600", bgColor: "bg-green-50" },
    { icon: Users, value: "2+", label: "Years Experience", color: "text-purple-600", bgColor: "bg-purple-50" },
    { icon: TrendingUp, value: "100%", label: "Dedication", color: "text-orange-600", bgColor: "bg-orange-50" }
  ];

  return (
    <section id="about" className="py-20 bg-background transition-colors duration-300 relative overflow-hidden">
      {/* Background decorative elements */}
      <motion.div 
        className="absolute top-10 left-10 w-20 h-20 bg-blue-100 rounded-full opacity-20"
        animate={{ 
          scale: [1, 1.2, 1],
          rotate: [0, 180, 360]
        }}
        transition={{ 
          duration: 8, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
      />
      <motion.div 
        className="absolute bottom-10 right-10 w-16 h-16 bg-cyan-100 rounded-full opacity-20"
        animate={{ 
          scale: [1, 1.3, 1],
          y: [0, -20, 0]
        }}
        transition={{ 
          duration: 6, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
      />

      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          <motion.h2 
            ref={ref}
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="section-heading text-foreground"
          >
            About Me
          </motion.h2>
          
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <motion.div
                whileHover={{ 
                  scale: 1.05,
                  rotateY: 5,
                  transition: { duration: 0.3 }
                }}
                className="relative"
              >
                <img 
                  src="https://images.unsplash.com/photo-1677442136019-21780ecad995?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                  alt="Artificial intelligence technology" 
                  className="rounded-xl shadow-lg w-full relative z-10"
                />
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl"
                  animate={{ 
                    opacity: [0.2, 0.4, 0.2],
                    scale: [1, 1.02, 1]
                  }}
                  transition={{ 
                    duration: 4, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                  }}
                />
              </motion.div>
            </motion.div>
            
            <motion.div 
              className="space-y-6"
              initial={{ opacity: 0, x: 50 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <motion.h3 
                className="text-2xl font-semibold text-slate-800 mb-4"
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                Passionate AI & Data Science Student
              </motion.h3>
              
              <motion.p 
                className="text-lg text-slate-600 leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.7 }}
              >
                I'm currently pursuing my B.E. in{" "}
                <motion.span 
                  className="text-blue-600 font-semibold"
                  whileHover={{ scale: 1.05 }}
                >
                  Artificial Intelligence & Data Science
                </motion.span>{" "}
                at {PERSONAL_INFO.institution}, maintaining a strong academic record with a CGPA of {PERSONAL_INFO.cgpa}/10.
              </motion.p>
              
              <motion.p 
                className="text-lg text-slate-600 leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.8 }}
              >
                Currently gaining hands-on experience as a{" "}
                <motion.span 
                  className="text-cyan-600 font-semibold"
                  whileHover={{ scale: 1.05 }}
                >
                  {CURRENT_EXPERIENCE.title}
                </motion.span>{" "}
                at {CURRENT_EXPERIENCE.company}, where I'm developing expertise in cloud infrastructure, networking, and IT security.
              </motion.p>
              
              {/* Enhanced Key Stats */}
              <motion.div 
                className="grid grid-cols-2 gap-4 mt-8"
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.9 }}
              >
                {stats.map((stat, index) => {
                  const Icon = stat.icon;
                  return (
                    <motion.div 
                      key={stat.label}
                      className={`text-center p-4 ${stat.bgColor} rounded-lg enhanced-card`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={inView ? { opacity: 1, scale: 1 } : {}}
                      transition={{ 
                        duration: 0.5, 
                        delay: 1.0 + (index * 0.1),
                        type: "spring",
                        stiffness: 100
                      }}
                      whileHover={{ 
                        scale: 1.05,
                        transition: { duration: 0.2 }
                      }}
                    >
                      <motion.div 
                        className={`text-3xl font-bold ${stat.color} mb-2`}
                        animate={{ 
                          scale: [1, 1.1, 1],
                          rotate: [0, 5, -5, 0]
                        }}
                        transition={{ 
                          duration: 2, 
                          repeat: Infinity, 
                          delay: index * 0.5 
                        }}
                      >
                        {stat.value}
                      </motion.div>
                      <div className="text-sm text-slate-500 flex items-center justify-center">
                        <Icon className="h-4 w-4 mr-1" />
                        {stat.label}
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
              
              {/* Enhanced Resume Download */}
              <motion.div 
                className="pt-6"
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 1.3 }}
              >
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button 
                    onClick={handleResumeDownload}
                    className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white magnetic"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download Resume
                  </Button>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
