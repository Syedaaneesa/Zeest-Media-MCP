import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronRight } from "lucide-react";
import { act, useState } from "react";

type NavItemType = {
    label: string;
    page: string;
    hasDropdown?: boolean;
    items?: NavItemType[];
};

function NavItem({
    item,
    level = 0,
    active
}: {
    item: NavItemType;
    level?: number;
    active: string | null;
}) {
    const [open, setOpen] = useState(false);

    return (
        <div
            className="relative"
            onMouseEnter={() => item.hasDropdown && setOpen(true)}
            onMouseLeave={() => setOpen(false)}
        >
            <a
                href={item.page}
                className={`flex items-center justify-between gap-1 transition-colors group
    ${level === 0
                        ? "text-white/80 hover:text-white py-2"
                        : "text-black hover:text-[#D34586] hover:bg-gray-100/80 px-4 py-2"
                    }
  `}>
                <span>{item.label}
                    {
                        level === 0 &&(
                    <span className={active === item.label ? "absolute bottom-1 left-0 w-full h-0.5 bg-[#D34586]" : "absolute bottom-1 left-0 w-0 h-0.5 bg-[#D34586] group-hover:w-full transition-all duration-300"} />
                        )
                    }
                </span>

                {item.hasDropdown &&
                    (level === 0 ? (
                        <ChevronDown className="w-4 h-4" />
                    ) : (
                        <ChevronRight className="w-4 h-4" />
                    ))}
            </a>

            {item.hasDropdown && item.items && (
                <AnimatePresence>
                    {open && (
                        <motion.div
                            initial={{ opacity: 0, y: level === 0 ? 10 : 0, x: level > 0 ? 10 : 0 }}
                            animate={{ opacity: 1, y: 0, x: 0 }}
                            exit={{ opacity: 0, y: level === 0 ? 10 : 0, x: level > 0 ? 10 : 0 }}
                            className={
                                level === 0
                                    ? "absolute top-full left-0 pt-2 z-50"
                                    : "absolute -top-2 left-full pl-0 z-50"
                            }
                        >
                            <div className="bg-white text-gray-700 rounded-xl shadow-xl border border-gray-100 py-2 min-w-65">
                                {item.items.map((child) => (
                                    <NavItem
                                        key={child.label}
                                        item={child}
                                        level={level + 1}
                                        active={active}
                                    />
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            )}
        </div>
    );
}


export default NavItem;