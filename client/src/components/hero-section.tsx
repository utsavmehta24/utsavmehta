import { ArrowRight, Download, Github, Linkedin, MessageCircle, Mail } from "lucide-react";
import { PERSONAL_INFO } from "@/lib/constants";

export default function HeroSection() {
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="home" className="min-h-screen gradient-bg flex items-center justify-center text-white relative overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 opacity-10">
        <img 
          src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080" 
          alt="Professional developer workspace" 
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="container mx-auto px-6 text-center relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Profile Image */}
          <img 
            src={PERSONAL_INFO.avatar} 
            alt={PERSONAL_INFO.name} 
            className="w-32 h-32 rounded-full mx-auto mb-8 border-4 border-white/20 shadow-2xl hover:scale-105 transition-transform duration-300"
          />
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Hi, I'm <span className="text-cyan-300">{PERSONAL_INFO.name}</span>
          </h1>
          <h2 className="text-xl md:text-2xl font-light mb-8 text-white/90">
            {PERSONAL_INFO.title}
          </h2>
          <p className="text-lg md:text-xl mb-12 text-white/80 max-w-2xl mx-auto leading-relaxed">
            Passionate developer exploring cutting-edge technologies in AI, web development, and data science. 
            Currently building innovative solutions and gaining real-world experience through internships.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <button 
              onClick={() => scrollToSection("projects")}
              className="btn-primary group"
            >
              <ArrowRight className="mr-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              View My Work
            </button>
            <button 
              onClick={() => scrollToSection("contact")}
              className="btn-secondary group"
            >
              <Mail className="mr-2 h-5 w-5" />
              Get In Touch
            </button>
          </div>
          
          {/* Social Links */}
          <div className="flex justify-center space-x-6">
            <a 
              href={PERSONAL_INFO.github} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-white/70 hover:text-white text-2xl transition-colors hover:scale-110 transform duration-200"
            >
              <Github />
            </a>
            <a 
              href={PERSONAL_INFO.linkedin} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-white/70 hover:text-white text-2xl transition-colors hover:scale-110 transform duration-200"
            >
              <Linkedin />
            </a>
            <a 
              href={PERSONAL_INFO.whatsapp} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-white/70 hover:text-white text-2xl transition-colors hover:scale-110 transform duration-200"
            >
              <MessageCircle />
            </a>
            <a 
              href={`mailto:${PERSONAL_INFO.email}`}
              className="text-white/70 hover:text-white text-2xl transition-colors hover:scale-110 transform duration-200"
            >
              <Mail />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
