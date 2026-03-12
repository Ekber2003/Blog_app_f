'use client';

import { useEffect, useState } from 'react';
import { userService } from '@/lib/userService';
import { User, Role } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { Plus, Edit, Trash2, Info } from 'lucide-react';
import { format } from 'date-fns';
import { az } from 'date-fns/locale';
import toast from 'react-hot-toast';
import CreateUserModal from '@/components/admin/CreateUserModal';
import EditUserModal from '@/components/admin/EditUserModal';

const ROLE_CONFIG: Record<Role, { cls: string; label: string }> = {
  [Role.SUPER_ADMIN]: { cls: 'bg-purple-100 text-purple-800',     label: 'Super Admin' },
  [Role.ADMIN]:       { cls: 'bg-red-100 text-red-800',           label: 'Admin' },
  [Role.AUTHOR]:      { cls: 'bg-blue-100 text-blue-800',         label: 'Müəllif' },
  [Role.USER]:        { cls: 'bg-[#e8f0e0] text-[#3d6b4f]',      label: 'İstifadəçi' },
};

export default function UsersPage() {
  const currentUser = useAuthStore((state) => state.user);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [filter, setFilter] = useState<Role | 'all'>('all');

  const isSuperAdmin = currentUser?.role.includes(Role.SUPER_ADMIN);

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const data = await userService.getAllUsers();
      setUsers(data);
    } catch {
      toast.error('İstifadəçilər yüklənərkən xəta baş verdi');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user: User) => {
    if (currentUser?.id !== user.id) {
      toast.error('Yalnız öz hesabınızı redaktə edə bilərsiniz');
      return;
    }
    setEditingUser(user);
  };

  const handleDelete = async (id: string, username: string) => {
    if (!isSuperAdmin) { toast.error('Yalnız Super Admin istifadəçi silə bilər'); return; }
    if (currentUser?.id === id) { toast.error('Öz hesabınızı silə bilməzsiniz'); return; }
    if (!confirm(`${username} istifadəçisini silmək istədiyinizdən əminsiniz?`)) return;
    try {
      await userService.deleteUser(id);
      setUsers(users.filter((u) => u.id !== id));
      toast.success('İstifadəçi silindi');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xəta baş verdi');
    }
  };

  const filterButtons: { key: Role | 'all'; label: string }[] = [
    { key: 'all',            label: `Hamısı (${users.length})` },
    { key: Role.SUPER_ADMIN, label: `Super Admin (${users.filter(u => u.role.includes(Role.SUPER_ADMIN)).length})` },
    { key: Role.ADMIN,       label: `Admin (${users.filter(u => u.role.includes(Role.ADMIN)).length})` },
    { key: Role.AUTHOR,      label: `Müəllif (${users.filter(u => u.role.includes(Role.AUTHOR)).length})` },
    { key: Role.USER,        label: `İstifadəçi (${users.filter(u => u.role.includes(Role.USER)).length})` },
  ];

  const filteredUsers = filter === 'all' ? users : users.filter((u) => u.role.includes(filter));

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div
          className="w-10 h-10 rounded-full animate-spin"
          style={{ border: '3px solid #c8b99a', borderTopColor: '#3d6b4f' }}
        />
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Lato:wght@300;400;500;700&display=swap');
        .font-playfair { font-family: 'Playfair Display', serif !important; }
        .user-row:hover { background-color: #f5f0e8; }
        .user-row { transition: background-color 0.15s; }
      `}</style>

      <div style={{ fontFamily: "'Lato', sans-serif" }}>
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
          <div>
            <h1 className="font-playfair text-2xl font-bold text-[#2c3e2d]">İstifadəçi İdarəetməsi</h1>
            <p className="text-sm text-[#8a7a65] mt-1">Ümumi {users.length} istifadəçi</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#3d6b4f] hover:bg-[#2d5239] text-white text-sm font-semibold rounded-xl transition-all shadow-sm"
          >
            <Plus size={16} /> Yeni İstifadəçi
          </button>
        </div>

        {/* Filter chips */}
        <div className="flex flex-wrap gap-2 mb-6">
          {filterButtons.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-full border transition-all ${
                filter === key
                  ? 'bg-[#3d6b4f] text-white border-[#3d6b4f]'
                  : 'bg-[#faf7f2] text-[#5a4e3a] border-[#c8b99a] hover:border-[#3d6b4f] hover:text-[#3d6b4f]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="bg-[#faf7f2] rounded-2xl border border-[#e0d8cc] overflow-hidden mb-5">
          {/* Header */}
          <div className="hidden sm:grid grid-cols-[2fr_2fr_1.5fr_1.5fr_auto] gap-4 px-5 py-3 bg-[#f0ece4] border-b border-[#e0d8cc] text-[10px] font-bold text-[#7a6a55] uppercase tracking-widest">
            <span>İstifadəçi</span>
            <span>Email</span>
            <span>Rol</span>
            <span>Qeydiyyat</span>
            <span className="text-right">Əməliyyat</span>
          </div>

          <div className="divide-y divide-[#e0d8cc]">
            {filteredUsers.map((user) => {
              const isOwnAccount = currentUser?.id === user.id;

              return (
                <div
                  key={user.id}
                  className="user-row grid grid-cols-1 sm:grid-cols-[2fr_2fr_1.5fr_1.5fr_auto] gap-3 sm:gap-4 px-5 py-4 items-center"
                >
                  {/* Avatar + username */}
                  <div className="flex items-center gap-3">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.username}
                        className="w-9 h-9 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#3d6b4f] to-[#7aab5a] flex items-center justify-center text-white text-sm font-bold shrink-0">
                        {user.username[0].toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-[#2c3e2d]">
                        {user.username}
                        {isOwnAccount && (
                          <span className="ml-2 text-[10px] text-[#3d6b4f] font-bold bg-[#e8f0e0] px-1.5 py-0.5 rounded-full">
                            Siz
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Email */}
                  <p className="text-sm text-[#7a6a55] truncate">{user.email}</p>

                  {/* Roles */}
                  <div className="flex flex-wrap gap-1">
                    {user.role.map((role) => {
                      const { cls, label } = ROLE_CONFIG[role] ?? ROLE_CONFIG[Role.USER];
                      return (
                        <span key={role} className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cls}`}>
                          {label}
                        </span>
                      );
                    })}
                  </div>

                  {/* Date */}
                  <p className="text-xs text-[#8a7a65]">
                    {format(new Date(user.createdAt), 'dd MMM yyyy', { locale: az })}
                  </p>

                  {/* Actions */}
                  <div className="flex items-center gap-1 sm:justify-end">
                    {isOwnAccount && (
                      <button
                        onClick={() => handleEdit(user)}
                        className="p-2 text-[#a89880] hover:text-[#3d6b4f] hover:bg-[#e8f0e0] rounded-lg transition-all"
                        title="Redaktə et"
                      >
                        <Edit size={15} />
                      </button>
                    )}
                    {isSuperAdmin && !isOwnAccount && (
                      <button
                        onClick={() => handleDelete(user.id, user.username)}
                        className="p-2 text-[#a89880] hover:text-[#b85c38] hover:bg-[#fce8e0] rounded-lg transition-all"
                        title="Sil"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Info box */}
        <div className="flex items-start gap-3 p-4 bg-[#e8f4fd] border border-[#b8d8f0] rounded-xl text-xs text-[#2a5a7a]">
          <Info size={15} className="shrink-0 mt-0.5 text-[#4a8aaa]" />
          <div>
            <p className="font-bold mb-1">İstifadəçi İdarəetməsi Qaydaları</p>
            <ul className="space-y-0.5 list-disc list-inside text-[#3a6a8a]">
              <li>Hər istifadəçi yalnız öz hesabını redaktə edə bilər</li>
              <li>Yalnız Super Admin istifadəçi silə bilər</li>
              <li>Super Admin hesabı silinə bilməz</li>
              <li>Yeni istifadəçi yaratmaq Admin və Super Admin üçün əlçatandır</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showCreateModal && (
        <CreateUserModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={(newUser) => { setUsers([...users, newUser]); setShowCreateModal(false); }}
        />
      )}
      {editingUser && (
        <EditUserModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSuccess={(updatedUser) => {
            setUsers(users.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
            setEditingUser(null);
          }}
        />
      )}
    </>
  );
}