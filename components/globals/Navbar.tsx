"use client"

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronDown, ShoppingBag, User2, LogOut } from 'lucide-react';
import { Button } from "@/components/ui/button";

import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/Cart';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getSupabaseBrowserClient } from '@/lib/supabase';
import NavItem from './RecursiveDropdown';
import { usePathname } from 'next/navigation';
import HolidayPromoBar from './NewYearNavbar';

export default function Navbar() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [openDropdowns, setOpenDropdowns] = useState<Set<string>>(new Set());
  const [active, setActive] = useState<string | null>(null);
  const supabase = getSupabaseBrowserClient();
  const pathname = usePathname();
  const { user } = useAuth();
  const { cart } = useCart()

  /**
   * 
   * ,
    {
      label: "ZM Crypto",
      page: "/zm-crypto",
    }
   */
  const navItems = [
    {
      label: "Home",
      page: "/",
    },
    {
      label: "ZM Newswire",
      page: "https://zmnewswire.com",
    },
    {
      label: "ZM Crypto",
      page: "/zm-crypto/",
    },
    {
      label: "GEO",
      page: "/seo-and-geo/",
    },
    {
      label: "Other Services",
      page: "#",
      hasDropdown: true,
      items: [
        {
          label: "Content Marketing",
          page: "/content-marketing/",
        },
        {
          label: "Website Design and Development",
          page: "/website-design-and-development/",
        }
      ],
    },
    {
      label: "Newsroom",
      page: "/newsroom/",
    },

    {
      label: "Contact Us",
      page: "/contact-us/",
    },
  ];
  const normalize = (path: string) =>
    path.replace(/\/+$/, "") || "/";

  useEffect(() => {
    const urlPath = normalize(window.location.pathname);

    const matchedItem = navItems.find(item => {
      if (item.hasDropdown) {
        return item.items.some(
          subItem => normalize(subItem.page) === urlPath
        );
      }

      return normalize(item.page) === urlPath;
    });

    setActive(matchedItem?.label || null);
  }, []);

  const toggleDropdown = (label: string) => {
    const newSet = new Set(openDropdowns);
    if (newSet.has(label)) {
      newSet.delete(label);
    } else {
      newSet.add(label);
    }
    setOpenDropdowns(newSet);
  };


  const handleLogout = () => {
    supabase.auth.signOut();
    localStorage.removeItem('token');
    window.location.reload();
  }

  const MobileNavItem = ({ item, depth = 0 }: { item: any; depth?: number }) => {
    const hasChildren = item.hasDropdown && item.items?.length > 0;
    const isOpen = openDropdowns.has(item.label);

    return (
      <div className={`${depth > 0 ? 'pl-6' : ''}`}>

        {hasChildren ? (
          <div>
            <button
              onClick={() => toggleDropdown(item.label)}
              className={`w-full flex items-center justify-between py-3 text-left text-white/80 hover:text-white transition-colors ${depth === 0 ? 'font-medium' : 'text-sm'}`}
            >
              <span>{item.label}</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  {item.items.map((subItem: any) => (
                    <MobileNavItem
                      key={subItem.label}
                      item={subItem}
                      depth={depth + 1}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <a
            href={item.page}
            onClick={() => setIsMobileOpen(false)}
            className={`block py-3 text-white/80 hover:text-white transition-colors ${depth > 0 ? 'text-sm' : ''}`}
          >
            {item.label}
          </a>
        )}
      </div>
    );
  };


  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-99 transition-all duration-300 bg-[#0B163F]/95 backdrop-blur-xl shadow-lg`}
    >

      <HolidayPromoBar />
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <a href={'/'} className="flex items-center gap-3 relative">
            <img
              src="/logo/logo1.png"
              width={215}
              height={80}
              alt="Zeest Media"
              className="h-20 w-auto object-contain"
            />
            <p className="text-white text-xs tracking-[0.3rem] font-roboto font-bold absolute bottom-1 left-[28%] ">
              Powered by AI
            </p>
          </a>

          <div className="hidden lg:flex items-center gap-8">
            {navItems.map((item) => (
              <NavItem key={item.label} item={item} active={active} />
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="hidden lg:flex items-center gap-4">

            {
              user ?
                <div className='flex items-center justify-center gap-4'>

                  <a href={'/dashboard'}>
                    <Button className="bg-[#D34586] cursor-pointer hover:bg-[#D34586]/90 text-white">
                      Dashboard
                    </Button>
                  </a>

                  <a href='/cart/' className="relative">
                    <div className="w-5 h-5 absolute -top-3 -right-1 flex items-center justify-center border-primary border bg-secondary rounded-full text-white p-1">
                      <p className='text-xs'>
                        {cart.length || 0}
                      </p>
                    </div>
                    <ShoppingBag className='text-primary' />
                  </a>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="w-8 h-8 flex items-center text-white bg-primary justify-center rounded-full border-white/20 hover:bg-white/10 hover:text-white gap-2">
                        {user?.user_metadata?.full_name?.[0] || user?.email?.charAt(0).toUpperCase() || <User2 className="w-4 h-4 text-[#D34586]" />}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className='mt-5 mr-5'>
                      <DropdownMenuGroup>
                        <DropdownMenuLabel> <a href="/dashboard" className='w-full h-full'>My Account</a></DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel onClick={handleLogout} className='text-red-500 cursor-pointer'>Logout</DropdownMenuLabel>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>

                </div>
                : <>
                  <a href={`/auth/login?redirect=${encodeURIComponent(pathname)}`}>
                    <Button className="bg-[#D34586] cursor-pointer hover:bg-[#D34586]/90 text-white">
                      Login
                    </Button>
                  </a>

                  <a href='/cart/' className="relative">
                    <div className="w-5 h-5 absolute -top-3 -right-1 flex items-center justify-center border-primary border bg-secondary rounded-full text-white p-1">
                      <p className='text-xs'>
                        {cart.length || 0}
                      </p>
                    </div>
                    <ShoppingBag className='text-primary' />
                  </a>

                </>
            }

          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="lg:hidden text-white p-2"
            rel="noopener noreferrer"
            aria-label={isMobileOpen ? "Close menu" : "Open menu"}
          >
            {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[#0B163F] border-t border-white/10"
          >
            <div className="px-6 py-4 space-y-1">
              {navItems.map((item) => (
                <MobileNavItem key={item.label} item={item} />
              ))}

              {/* Auth & Cart Section */}
              <div className="pt-6 border-t border-white/10 flex flex-col gap-y-3">
                {user ? (
                  <>
                    <a href="/dashboard" onClick={() => setIsMobileOpen(false)}>
                      <Button className="w-full bg-[#D34586] hover:bg-[#D34586]/90 text-white">
                        Dashboard
                      </Button>
                    </a>
                    <Button
                      onClick={() => { handleLogout(); setIsMobileOpen(false); }}
                      variant="outline"
                      className="flex items-center justify-center gap-2 border-white/20 hover:bg-white/10 hover:text-white"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </Button>
                  </>
                ) : (
                  <a href={`/auth/login?redirect=${encodeURIComponent(pathname)}`} onClick={() => setIsMobileOpen(false)}>
                    <Button className="w-full bg-[#D34586] hover:bg-[#D34586]/90 text-white">
                      Login
                    </Button>
                  </a>
                )}

                <a href="/cart/" onClick={() => setIsMobileOpen(false)} className="relative">
                  <Button className="w-full bg-[#D34586] hover:bg-[#D34586]/90 text-white flex items-center justify-center gap-2">
                    <ShoppingBag className="w-5 h-5" />
                    Cart
                    <span className="ml-1 text-xs bg-white/20 px-2 py-0.5 rounded-full">
                      {cart.length || 0}
                    </span>
                  </Button>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
