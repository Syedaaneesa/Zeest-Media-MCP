"use client";

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Shield, Briefcase, User, Mail, RefreshCw, ChevronDown, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { AnimatePresence } from 'framer-motion';
import { useAdminPressRelease } from '@/context/AdminPressReleases';
import { toast } from 'sonner';

// "super-admin" gets the full /admin dashboard. "sales" is the role a
// super-admin can hand to their sales team so they can generate and edit
// press-release reports only (see lib/auth.ts's getReportEditorClient and
// app/admin/layout.tsx). "user" isn't a real stored role - it just means no
// app_metadata.role is set, i.e. a plain customer.
type RoleValue = "super-admin" | "sales" | "user";

const ROLE_META: Record<
  RoleValue,
  { label: string; icon: typeof Shield; className: string }
> = {
  "super-admin": { label: "Admin", icon: Shield, className: "bg-[#D34586]/10 text-[#D34586]" },
  sales: { label: "Sales", icon: Briefcase, className: "bg-[#1676BF]/10 text-[#1676BF]" },
  user: { label: "User", icon: User, className: "bg-gray-100 text-gray-600" },
};

function roleOf(u: any): RoleValue {
  const role = u?.app_metadata?.role;
  return role === "super-admin" || role === "sales" ? role : "user";
}

export default function AdminUsers({ users: initialUsers }: { users: any[] }) {
  const [users, setUsers] = useState<any[]>(initialUsers);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | RoleValue>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const { pressReleases, loading } = useAdminPressRelease();

  useEffect(() => {
    setUsers(initialUsers);
  }, [initialUsers]);

  const getReleaseCount = (id: string) => pressReleases.filter((pr) => pr.user_id === id).length;

  const filtered = users.filter(u => {
    const matchSearch = !search || u.user_metadata?.full_name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || roleOf(u) === roleFilter;
    return matchSearch && matchRole;
  });

  const handleRoleChange = async (userId: string, role: RoleValue) => {
    setUpdatingId(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: role === "user" ? "user" : role }),
      });
      const json = await res.json();

      if (!json?.success) {
        throw new Error(json?.message || "Failed to update role");
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, app_metadata: json.data?.app_metadata ?? { ...u.app_metadata, role: role === "user" ? undefined : role } } : u))
      );
      toast.success(`Role updated to ${ROLE_META[role].label}`);
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Failed to update role");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: users.length, color: '#0B163F' },
          { label: 'Admins', value: users.filter(u => roleOf(u) === "super-admin").length, color: '#D34586' },
          { label: 'Sales', value: users.filter(u => roleOf(u) === "sales").length, color: '#1676BF' },
          { label: 'Regular Users', value: users.filter(u => roleOf(u) === "user").length, color: '#0B163F' },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search users by name or email..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D34586]/20 focus:border-[#D34586]"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'super-admin', 'sales', 'user'] as const).map(r => (
            <button key={r} onClick={() => setRoleFilter(r)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg capitalize transition-all ${roleFilter === r ? 'bg-[#0B163F] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              {r === 'all' ? 'All Roles' : ROLE_META[r].label}
            </button>
          ))}
        </div>
        <button onClick={() => { }} className="text-gray-400 hover:text-gray-600 px-2">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-[#0B163F]">Users <span className="text-gray-400 font-normal">({filtered.length})</span></h2>
        </div>

        {loading ? (
          <div className="w-full h-full flex items-center justify-center py-16">
            <div className="w-16 h-16 rounded-full border-4 border-[#D34586]/20 border-t-[#D34586] mb-4 animate-spin flex items-center justify-center" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400">No users found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  <th className="px-6 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">User</th>
                  <th className="px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Email</th>
                  <th className="px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Role</th>
                  <th className="px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Company Name</th>
                  <th className="px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Releases</th>
                  <th className="px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Joined</th>
                  <th className="px-4 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#D34586]/15 flex items-center justify-center text-[#D34586] text-sm font-bold shrink-0">
                          {u.user_metadata?.avatar_url ? (
                            <img src={u.user_metadata.avatar_url} alt="Avatar"
                              referrerPolicy="no-referrer"   // ← Add this
                              crossOrigin="anonymous"        // ← Also helpful
                              className="w-full h-full object-cover rounded-full" />
                          ) : (
                            u.email?.[0]?.toUpperCase() || 'U'
                          )}
                        </div>
                        <span className="font-medium text-[#0B163F]">{u.user_metadata?.full_name || '-'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-gray-600"><a href={`mailto:${u.email}`}>{u.email}</a></td>
                    <td className="px-4 py-4">
                      <RoleDropdown
                        current={roleOf(u)}
                        updating={updatingId === u.id}
                        onChange={(role) => handleRoleChange(u.id, role)}
                      />
                    </td>
                    <td className="px-4 py-4">{u.user_metadata?.company_name || '-'}</td>
                    <td className="px-4 py-4">
                      <span className="text-sm font-semibold text-[#0B163F]">{getReleaseCount(u.id)}</span>
                      <span className="text-xs text-gray-400"> releases</span>
                    </td>
                    <td className="px-4 py-4 text-gray-500 text-xs">
                      {u.created_at ? format(new Date(u.created_at), 'MMM d, yyyy') : '-'}
                    </td>
                    <td className="px-4 py-4">
                      <a href={`mailto:${u.email}`}
                        className="w-8 h-8 rounded-lg bg-[#1676BF]/10 text-[#1676BF] items-center justify-center hover:bg-[#1676BF]/20 transition-colors inline-flex">
                        <Mail className="w-4 h-4" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function RoleDropdown({
  current,
  updating,
  onChange,
}: {
  current: RoleValue;
  updating: boolean;
  onChange: (role: RoleValue) => void;
}) {
  const [open, setOpen] = useState(false);
  const meta = ROLE_META[current];
  const Icon = meta.icon;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        disabled={updating}
        className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-full disabled:opacity-60 ${meta.className}`}
      >
        {updating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Icon className="w-3 h-3" />}
        {meta.label}
        <ChevronDown className="w-3 h-3" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute left-0 top-full mt-1 z-20 bg-white border border-gray-200 rounded-xl shadow-xl py-1 min-w-32.5"
            >
              {(Object.keys(ROLE_META) as RoleValue[]).map((r) => {
                const RoleIcon = ROLE_META[r].icon;
                return (
                  <button key={r} onClick={() => { onChange(r); setOpen(false); }}
                    className={`w-full flex items-center gap-2 px-3 py-2 text-xs whitespace-nowrap hover:bg-gray-50 ${current === r ? 'font-bold' : ''}`}
                  >
                    <RoleIcon className="w-3 h-3" />
                    {ROLE_META[r].label}
                    {current === r && <span className="ml-auto">✓</span>}
                  </button>
                );
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
