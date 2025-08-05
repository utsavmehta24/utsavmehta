import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Sun, Moon } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";

const navigation = [
  { name: "Home", href: "#home" },
  { name: "About", href: "#about" },
  { name: "Skills", href: "#skills" },
  { name: "Projects", href: "#projects" },
  { name: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Custom theme toggle switch
  const isDark = theme === 'dark';

  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      isScrolled ? 'bg-primary/95 backdrop-blur-md' : 'glass-effect'
    } border-b border-white/20`}>
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="text-xl font-bold text-white">
            Utsav Mehta
          </div>
          
          {/* Desktop Navigation - Centered */}
          <div className="hidden md:flex items-center justify-center flex-1 mx-4">
            <div className="flex items-center space-x-8">
              {navigation.map((item) => (
                <Button
                  key={item.name}
                  variant="ghost"
                  onClick={() => scrollToSection(item.href)}
                  className="text-white/90 hover:text-white transition-colors"
                >
                  {item.name}
                </Button>
              ))}
            </div>
          </div>

          {/* Theme Toggle - Right Side */}
          <div className="hidden md:flex items-center">
            <div className="relative flex items-center">
              <input
                type="checkbox"
                id="theme-toggle"
                checked={isDark}
                onChange={toggleTheme}
                className="opacity-0 absolute"
                style={{ width: 50, height: 26 }}
              />
              <label
                htmlFor="theme-toggle"
                className="bg-black w-[50px] h-[26px] rounded-full flex justify-between items-center px-2 cursor-pointer relative"
                style={{ padding: 5 }}
              >
                {/* Moon Icon */}
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="#f1c40f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>
                {/* Sun Icon */}
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="#f39c12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
                {/* Ball */}
                <span
                  className="absolute bg-white w-[22px] h-[22px] rounded-full top-[2px] left-[2px] transition-transform duration-200"
                  style={{ transform: isDark ? 'translateX(24px)' : 'translateX(0)' }}
                />
              </label>
            </div>
          </div>

          {/* Mobile Navigation */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden text-white">
                {/* No icon, just button for mobile menu */}
                Menu
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-secondary text-white">
              <div className="flex flex-col space-y-6 mt-8">
                {navigation.map((item) => (
                  <Button
                    key={item.name}
                    variant="ghost"
                    onClick={() => scrollToSection(item.href)}
                    className="text-left text-white/90 hover:text-white transition-colors text-lg"
                  >
                    {item.name}
                  </Button>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
