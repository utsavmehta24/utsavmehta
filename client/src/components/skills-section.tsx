import { Code, Layers, Cloud, Brain, Globe, Smartphone, Zap, Target, TrendingUp } from "lucide-react";
import { SKILLS } from "@/lib/constants";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import type { LucideIcon } from "lucide-react";

interface SkillCategory {
  title: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  gradient: string;
  skills: Array<{ name: string; level: number }>;
  delay: number;
}

const skillCategories: SkillCategory[] = [
  {
    title: "Programming",
    icon: Code,
    color: "text-blue-500",
    bgColor: "bg-blue-100",
    gradient: "from-blue-500 to-cyan-500",
    skills: SKILLS.programming,
    delay: 0.1
  },
  {
    title: "Frameworks",
    icon: Layers,
    color: "text-cyan-500",
    bgColor: "bg-cyan-100",
    gradient: "from-cyan-500 to-teal-500",
    skills: SKILLS.frameworks,
    delay: 0.2
  },
  {
    title: "Cloud & DevOps",
    icon: Cloud,
    color: "text-green-500",
    bgColor: "bg-green-100",
    gradient: "from-green-500 to-emerald-500",
    skills: SKILLS.cloud,
    delay: 0.3
  },
  {
    title: "AI & Data Science",
    icon: Brain,
    color: "text-purple-500",
    bgColor: "bg-purple-100",
    gradient: "from-purple-500 to-pink-500",
    skills: SKILLS.ai,
    delay: 0.4
  },
  {
    title: "Web Development",
    icon: Globe,
    color: "text-orange-500",
    bgColor: "bg-orange-100",
    gradient: "from-orange-500 to-red-500",
    skills: SKILLS.web,
    delay: 0.5
  },
  {
    title: "Mobile Development",
    icon: Smartphone,
    color: "text-indigo-500",
    bgColor: "bg-indigo-100",
    gradient: "from-indigo-500 to-purple-500",
    skills: SKILLS.mobile,
    delay: 0.6
  }
];

export default function SkillsSection() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  return (
    <section id="skills" className="py-20 bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 relative overflow-hidden">
      {/* Background decorative elements */}
      <motion.div 
        className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-r from-blue-100 to-cyan-100 rounded-full opacity-30"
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
        className="absolute bottom-10 right-10 w-24 h-24 bg-gradient-to-r from-purple-100 to-pink-100 rounded-full opacity-30"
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
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <motion.h2 
            className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-gray-900 to-blue-600 dark:from-white dark:to-blue-400 bg-clip-text text-transparent"
            whileHover={{ scale: 1.02 }}
          >
            Skills & Expertise
          </motion.h2>
          <motion.p 
            className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            A comprehensive overview of my technical skills and expertise across various domains
          </motion.p>
        </motion.div>

        <div ref={ref} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {skillCategories.map((category) => {
            const Icon = category.icon;
            return (
              <motion.div 
                key={category.title}
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
                transition={{ 
                  duration: 0.6, 
                  delay: category.delay,
                  type: "spring",
                  stiffness: 100
                }}
                whileHover={{ 
                  y: -5,
                  scale: 1.02,
                  transition: { duration: 0.3 }
                }}
                className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 dark:border-gray-700 relative overflow-hidden group"
              >
                {/* Category Header */}
                <div className="flex items-center mb-6">
                  <motion.div 
                    className={`p-3 rounded-xl ${category.bgColor} mr-4 group-hover:scale-110 transition-transform duration-300`}
                    whileHover={{ rotate: 12 }}
                  >
                    <Icon className={`h-7 w-7 ${category.color}`} />
                  </motion.div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                      {category.title}
                    </h3>
                    <div className="flex items-center space-x-2 mt-1">
                      <Zap className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {category.skills.length} skills
                      </span>
                    </div>
                  </div>
                </div>

                {/* Skills List */}
                <div className="space-y-4">
                  {category.skills.map((skill, skillIndex) => (
                    <motion.div 
                      key={skill.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={inView ? { opacity: 1, x: 0 } : {}}
                      transition={{ 
                        duration: 0.5, 
                        delay: category.delay + (skillIndex * 0.1) 
                      }}
                      className="group/skill"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-700 dark:text-gray-300 font-medium group-hover/skill:text-gray-900 dark:group-hover/skill:text-white transition-colors">
                          {skill.name}
                        </span>
                        <span className="text-sm font-bold text-gray-500 dark:text-gray-400">
                          {skill.level}%
                        </span>
                      </div>
                      
                      {/* Progress Bar */}
                      <div className="relative">
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={inView ? { width: `${skill.level}%` } : {}}
                            transition={{ 
                              duration: 1.5, 
                              delay: category.delay + (skillIndex * 0.1),
                              ease: "easeOut"
                            }}
                            className={`h-3 rounded-full bg-gradient-to-r ${category.gradient} relative overflow-hidden`}
                          >
                            {/* Shimmer effect */}
                            <motion.div
                              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                              animate={{ 
                                x: ["-100%", "100%"]
                              }}
                              transition={{ 
                                duration: 2, 
                                repeat: Infinity, 
                                delay: category.delay + (skillIndex * 0.1) + 1
                              }}
                            />
                          </motion.div>
                        </div>
                        
                        {/* Progress indicator */}
                        <motion.div
                          className="absolute -top-1 w-2 h-5 bg-white dark:bg-gray-800 rounded-full shadow-lg border-2 border-gray-200 dark:border-gray-600"
                          initial={{ left: 0 }}
                          animate={inView ? { left: `${skill.level}%` } : {}}
                          transition={{ 
                            duration: 1.5, 
                            delay: category.delay + (skillIndex * 0.1),
                            ease: "easeOut"
                          }}
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Category Footer */}
                <motion.div 
                  className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700"
                  initial={{ opacity: 0 }}
                  animate={inView ? { opacity: 1 } : {}}
                  transition={{ duration: 0.5, delay: category.delay + 0.5 }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Target className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        Expert Level
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="h-4 w-4 text-green-500" />
                      <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                        Growing
                      </span>
                    </div>
                  </div>
                </motion.div>

                {/* Hover glow effect */}
                <motion.div
                  className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                />
              </motion.div>
            );
          })}
        </div>

        {/* Skills Summary */}
        <motion.div 
          className="mt-16 text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          <motion.div 
            className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-8 rounded-2xl border border-blue-100 dark:border-blue-800"
            whileHover={{ scale: 1.02 }}
          >
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Continuous Learning & Growth
            </h3>
            <p className="text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              I'm constantly expanding my skill set and staying updated with the latest technologies. 
              My passion for learning drives me to explore new frameworks, tools, and methodologies 
              to deliver cutting-edge solutions.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
