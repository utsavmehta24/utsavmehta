import { PERSONAL_INFO } from "@/lib/constants";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer className="bg-slate-800 text-white py-12">
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {/* About Column */}
            <div>
              <h3 className="text-xl font-semibold mb-4">{PERSONAL_INFO.name}</h3>
              <p className="text-slate-300 leading-relaxed">
                B.E. Artificial Intelligence & Data Science student passionate about building innovative 
                technology solutions and exploring the frontiers of AI.
              </p>
            </div>
            
            {/* Quick Links */}
            <div>
              <h3 className="text-xl font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                {["about", "skills", "projects", "contact"].map((section) => (
                  <li key={section}>
                    <button
                      onClick={() => scrollToSection(section)}
                      className="text-slate-300 hover:text-white transition-colors capitalize"
                    >
                      {section}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Contact Info */}
            <div>
              <h3 className="text-xl font-semibold mb-4">Get In Touch</h3>
              <div className="space-y-2">
                <p className="text-slate-300">
                  <a 
                    href={`mailto:${PERSONAL_INFO.email}`}
                    className="hover:text-white transition-colors"
                  >
                    {PERSONAL_INFO.email}
                  </a>
                </p>
                <p className="text-slate-300">
                  <a 
                    href={`tel:${PERSONAL_INFO.phone}`}
                    className="hover:text-white transition-colors"
                  >
                    {PERSONAL_INFO.phone}
                  </a>
                </p>
                <p className="text-slate-300">{PERSONAL_INFO.location}</p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-slate-600 mt-8 pt-8 text-center">
            <p className="text-slate-300">
              © {currentYear} {PERSONAL_INFO.name}. All rights reserved.
            </p>
            <p className="text-slate-400 text-sm mt-2">
              Built with passion using modern web technologies
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
