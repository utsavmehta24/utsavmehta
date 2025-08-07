import { Award, Cloud, Brain, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiAmazon } from "react-icons/si";
import { CERTIFICATIONS, CURRENT_EXPERIENCE } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";

const iconMap = {
  aws: SiAmazon,
  brain: Brain,
  cloud: Cloud,
  robot: Bot
};

export default function CertificationsSection() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  return (
    <section className="py-20 bg-slate-50 dark:bg-gray-900 relative overflow-hidden">
      {/* Background decorative elements */}
      <motion.div 
        className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-full opacity-30"
        animate={{ 
          scale: [1, 1.3, 1],
          rotate: [0, 180, 360]
        }}
        transition={{ 
          duration: 12, 
          repeat: Infinity, 
          ease: "linear" 
        }}
      />
      <motion.div 
        className="absolute bottom-10 right-10 w-24 h-24 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/20 dark:to-pink-900/20 rounded-full opacity-30"
        animate={{ 
          scale: [1, 1.2, 1],
          y: [0, -20, 0]
        }}
        transition={{ 
          duration: 8, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
      />

      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="section-heading text-slate-800 dark:text-white"
          >
            Certifications & Achievements
          </motion.h2>
          
          <div ref={ref} className="grid md:grid-cols-2 gap-8 mb-12">
            {CERTIFICATIONS.map((cert, index) => {
              const IconComponent = iconMap[cert.icon as keyof typeof iconMap] || Award;
              return (
                <motion.div 
                  key={index} 
                  initial={{ opacity: 0, y: 30 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  whileHover={{ 
                    scale: 1.02,
                    transition: { duration: 0.3 }
                  }}
                  className="group bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg transform transition-all duration-300 hover:shadow-xl border border-gray-100 dark:border-gray-700"
                >
                  <div className="flex items-start space-x-4">
                    <motion.div 
                      className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0 transform transition-transform duration-300 group-hover:rotate-6"
                      whileHover={{ scale: 1.1 }}
                    >
                      <IconComponent className="h-8 w-8 text-blue-600 dark:text-blue-400 transition-all duration-300 group-hover:scale-110" />
                    </motion.div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-2 transition-colors duration-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        {cert.title}
                      </h3>
                      <p className="text-slate-600 dark:text-gray-300 text-sm mb-3 leading-relaxed transition-colors duration-300 group-hover:text-slate-700 dark:group-hover:text-gray-200">
                        {cert.description}
                      </p>
                      <div className="flex flex-wrap gap-1 mb-4">
                        {cert.technologies.map((tech, techIndex) => (
                          <motion.div
                            key={techIndex} 
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={inView ? { opacity: 1, scale: 1 } : {}}
                            transition={{ duration: 0.3, delay: (index * 0.1) + (techIndex * 0.05) }}
                            whileHover={{ scale: 1.05 }}
                          >
                            <Badge 
                              variant="outline" 
                              className="text-xs transition-all duration-300 hover:bg-blue-100 dark:hover:bg-blue-900/30 dark:border-gray-600 dark:text-gray-300"
                          >
                            {tech}
                          </Badge>
                          </motion.div>
                        ))}
                      </div>

                      {"link" in cert && cert.link && (
                        <div className="pt-1">
                          <Button asChild variant="outline" size="sm" className="transition-all duration-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:border-gray-600 dark:text-gray-300">
                            <a href={cert.link as string} target="_blank" rel="noopener noreferrer">
                              View Certificate
                            </a>
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* LinkedIn CTA for more certificates */}
          <motion.div 
            className="mb-16 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <span className="text-slate-700 dark:text-gray-300 text-base mr-2">To get to know more certificates,</span>
            <motion.a
              href="https://www.linkedin.com/in/utsav-mehta-462653258/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-blue-600 dark:text-blue-400 font-semibold underline hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              click here to view on LinkedIn
            </motion.a>
          </motion.div>
          
          {/* Current Experience */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.6 }}
            whileHover={{ 
              scale: 1.01,
              transition: { duration: 0.3 }
            }}
            className="bg-gradient-to-r from-blue-600 to-cyan-600 dark:from-blue-700 dark:to-cyan-700 text-white p-8 rounded-xl transform transition-all duration-500 hover:shadow-2xl"
          >
            <div className="text-center">
              <motion.h3 
                className="text-2xl font-bold mb-4 transform transition-transform duration-300 hover:scale-105"
                whileHover={{ scale: 1.05 }}
              >
                Current Experience
              </motion.h3>
              <div className="max-w-3xl mx-auto">
                <h4 className="text-xl font-semibold mb-2 transition-all duration-300 hover:text-blue-200">
                  {CURRENT_EXPERIENCE.title}
                </h4>
                <p className="text-lg mb-2 transition-all duration-300">
                  {CURRENT_EXPERIENCE.company}
                </p>
                <p className="text-blue-200 dark:text-blue-100 mb-4 transition-all duration-300">
                  {CURRENT_EXPERIENCE.duration}
                </p>
                <p className="text-blue-100 dark:text-blue-200 leading-relaxed transition-all duration-300">
                  {CURRENT_EXPERIENCE.description}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
