"use client";

import React, { useState } from "react";
import { 
  Users as UsersIcon, 
  Search, 
  Plus, 
  MoreVertical, 
  Shield, 
  UserCircle,
  Mail,
  Phone,
  Edit2,
  Trash2,
  X,
  Check
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import FormattedDate from "@/components/FormattedDate";
import { useToast } from "@/components/Toast";
import { useLanguage } from "@/components/LanguageProvider";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}


export default function UsersPage() {
  const { t, isRTL, language } = useLanguage();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    role: "CASHIER",
    status: "Active"
  });

  const { showToast } = useToast();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      if (Array.isArray(data)) setUsers(data);
    } catch (e) {
      console.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchUsers();
  }, []);

  const openAddModal = () => {
    setEditingUser(null);
    setFormData({ name: "", username: "", password: "", role: "CASHIER", status: "Active" });
    setIsModalOpen(true);
  };

  const openEditModal = (user: any) => {
    setEditingUser(user);
    setFormData({ 
      name: user.username, // In schema we only have username
      username: user.username, 
      password: "",
      role: user.role, 
      status: "Active" 
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this user?")) {
      try {
        await fetch(`/api/users/${id}`, { method: "DELETE" });
        showToast("User deleted successfully", "info");
        fetchUsers();
      } catch (e) {
        showToast("Failed to delete user", "error");
      }
    }
  };

  const handleSaveUser = async () => {
    if (!formData.username) return;

    try {
      if (editingUser) {
        await fetch(`/api/users/${editingUser.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: formData.role }),
        });
        showToast("User updated successfully");
      } else {
        await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            name: formData.name,
            username: formData.username,
            password: formData.password || "admin123",
            role: formData.role 
          }),
        });
        showToast("New user added successfully");
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (e) {
      showToast("Failed to save user", "error");
    }
  };

  return (
    <div className="p-8 space-y-8 animate-fade-in relative" dir={isRTL ? "rtl" : "ltr"}>
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{t('users')}</h2>
          <p className="text-muted-foreground">{isRTL ? "إدارة طاقم العمل، الصلاحيات، والملفات الشخصية." : "Manage staff roles, access permissions, and profiles."}</p>
        </div>
        <button 
          onClick={openAddModal}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-5 h-5" /> {t('add_user')}
        </button>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
            <UsersIcon className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Total Staff</p>
            <p className="text-2xl font-black">{users.length}</p>
          </div>
        </div>
        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center">
            <Shield className="w-6 h-6 text-emerald-500" />
          </div>
          <div>
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Admins</p>
            <p className="text-2xl font-black">{users.filter(u => u.role === "ADMIN").length}</p>
          </div>
        </div>
        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center">
            <UserCircle className="w-6 h-6 text-secondary" />
          </div>
          <div>
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Pharmacists</p>
            <p className="text-2xl font-black">{users.filter(u => u.role === "PHARMACIST").length}</p>
          </div>
        </div>
        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center">
            <UserCircle className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Cashiers</p>
            <p className="text-2xl font-black">{users.filter(u => u.role === "CASHIER").length}</p>
          </div>
        </div>
      </div>

      {/* Search and Table */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-border flex justify-between items-center bg-muted/20">
          <div className="relative w-80 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors w-4 h-4" />
            <input
              type="text"
              placeholder="Search users..."
              className="w-full bg-background border border-border rounded-lg py-2 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm shadow-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-muted/50 border-b border-border">
              <tr className="text-muted-foreground text-[10px] uppercase font-bold tracking-widest">
                <th className="px-6 py-4">{isRTL ? "المستخدم" : "User"}</th>
                <th className="px-6 py-4">{t('role')}</th>
                <th className="px-6 py-4">{isRTL ? "معلومات الاتصال" : "Contact Info"}</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right rtl:text-left">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <span className="font-bold block">{user.username}</span>
                        <span className="text-xs text-muted-foreground">{user.role}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "text-[10px] uppercase font-bold px-2.5 py-1 rounded-full tracking-wider",
                      user.role === "ADMIN" ? "bg-emerald-500/10 text-emerald-500" :
                      user.role === "PHARMACIST" ? "bg-secondary/10 text-secondary" :
                      "bg-amber-500/10 text-amber-500"
                    )}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-xs text-muted-foreground">
                      Joined: <FormattedDate date={user.createdAt} />
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-500">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Active
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => openEditModal(user)}
                        className="p-2 hover:bg-primary/10 hover:text-primary rounded-lg transition-colors" 
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(user.id)}
                        className="p-2 hover:bg-rose-500/10 hover:text-rose-500 rounded-lg transition-colors text-muted-foreground" 
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-muted-foreground">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in" style={{ animationDuration: '0.2s' }}>
            <div className="p-6 border-b border-border flex justify-between items-center bg-muted/20">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <UsersIcon className="text-primary w-5 h-5" />
                {editingUser 
                  ? (isRTL ? "تعديل بيانات الموظف" : "Edit Staff Member") 
                  : (isRTL ? "إضافة موظف جديد" : "Add New Staff Member")}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-muted rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground">Full Name</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. John Doe" 
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">Username</label>
                  <input 
                    type="text" 
                    value={formData.username}
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    placeholder="johndoe" 
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">{t('role')}</label>
                  <select 
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium appearance-none"
                  >
                    <option value="CASHIER">{t('cashier')}</option>
                    <option value="PHARMACIST">{t('pharmacist')}</option>
                    <option value="ADMIN">{t('admin')}</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground">Status</label>
                <select 
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium appearance-none"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              {!editingUser && (
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">Temporary Password</label>
                  <input type="password" placeholder="••••••••" className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" />
                  <p className="text-xs text-muted-foreground mt-1">User will be forced to change this on first login.</p>
                </div>
              )}
            </div>
            <div className="p-6 border-t border-border bg-muted/20 flex justify-end gap-3">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2.5 font-bold hover:bg-muted rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveUser}
                className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Check className="w-4 h-4" /> {editingUser ? "Save Changes" : "Create User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
