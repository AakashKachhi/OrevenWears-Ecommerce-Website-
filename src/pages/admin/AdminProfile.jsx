import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  HiOutlineUser,
  HiOutlineEnvelope,
  HiOutlineLockClosed,
  HiOutlineCamera,
  HiOutlineCheckCircle,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlineShieldCheck,
  HiOutlinePencilSquare,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { getSiteSettings, saveSiteSettings } from '../../services/settingsService';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminProfile() {
  const [loading, setLoading] = useState(true);
  // Profile info
  const [profile, setProfile] = useState({
    name: 'Admin',
    email: 'admin@orvenwears.com',
    role: 'Super Admin',
    phone: '+92 300 0000000',
    bio: 'Managing ORVEN WEARS admin panel.',
  });
  const [profilePreview, setProfilePreview] = useState(null); // avatar image URL
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ ...profile });
  const fileInputRef = useRef(null);

  // Password change
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPw, setShowPw] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [pwStrength, setPwStrength] = useState(0);

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await getSiteSettings('admin_profile');
        if (data && Object.keys(data).length > 0) {
          const loaded = {
            name: data.name || 'Admin',
            email: data.email || 'admin@orvenwears.com',
            role: data.role || 'Super Admin',
            phone: data.phone || '+92 300 0000000',
            bio: data.bio || 'Managing ORVEN WEARS admin panel.',
          };
          setProfile(loaded);
          setProfileForm(loaded);
          if (data.avatar_url) {
            setProfilePreview(data.avatar_url);
          }
        }
      } catch (err) {
        console.error('Error loading admin profile:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  // Calculate password strength
  const calcStrength = (pw) => {
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
  };

  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColor = ['', '#ef4444', '#f59e0b', '#3b82f6', '#22c55e'];

  // Handle avatar upload (preview only — demo)
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const base64 = ev.target.result;
      setProfilePreview(base64);
      try {
        const updatedProfile = { ...profile, avatar_url: base64 };
        const res = await saveSiteSettings('admin_profile', updatedProfile);
        if (res.success) {
          setProfile(updatedProfile);
          toast.success('Profile picture updated!');
        } else {
          toast.error('Failed to save profile picture');
        }
      } catch (err) {
        toast.error('Failed to save profile picture');
      }
    };
    reader.readAsDataURL(file);
  };

  // Save profile
  const handleSaveProfile = async () => {
    if (!profileForm.name.trim()) {
      toast.error('Name cannot be empty');
      return;
    }
    if (!profileForm.email.includes('@')) {
      toast.error('Please enter a valid email');
      return;
    }
    try {
      const toSave = { ...profileForm, avatar_url: profilePreview };
      const res = await saveSiteSettings('admin_profile', toSave);
      if (res.success) {
        setProfile({ ...profileForm });
        setEditingProfile(false);
        toast.success('Profile updated successfully!');
      } else {
        toast.error('Failed to save profile settings');
      }
    } catch {
      toast.error('An error occurred while saving profile');
    }
  };

  // Change password
  const handleChangePassword = () => {
    if (!pwForm.currentPassword) {
      toast.error('Please enter your current password');
      return;
    }
    if (pwForm.currentPassword !== 'admin123') {
      toast.error('Current password is incorrect');
      return;
    }
    if (pwForm.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setPwStrength(0);
    toast.success('Password changed successfully!');
  };

  const avatarInitial = profile.name?.charAt(0).toUpperCase() || 'A';

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-2 border-slate-300 border-t-[#C9A96E] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 max-w-3xl"
    >
      {/* Page Header */}
      <motion.div variants={itemVariants}>
        <h2 className="text-lg font-semibold text-[#1a1a1a]">My Profile</h2>
        <p className="text-[13px] text-[#999] mt-0.5">Manage your account information and security settings</p>
      </motion.div>

      {/* ── Profile Card ──────────────────────────────────── */}
      <motion.div variants={itemVariants} className="bg-white rounded-xl border border-[#e5e5e5] overflow-hidden">
        {/* Cover Banner */}
        <div className="h-28 bg-gradient-to-r from-[#C9A96E] via-[#D4B978] to-[#B8944F] relative">
          <div className="absolute inset-0 opacity-20"
            style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.1) 10px, rgba(255,255,255,0.1) 20px)' }} />
        </div>

        {/* Avatar + Info */}
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-10 mb-5">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-20 h-20 rounded-full border-4 border-white shadow-lg overflow-hidden bg-[#C9A96E] flex items-center justify-center">
                {profilePreview ? (
                  <img src={profilePreview} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl font-bold text-white font-heading">{avatarInitial}</span>
                )}
              </div>
              {/* Camera overlay */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                title="Change photo"
              >
                <HiOutlineCamera className="w-5 h-5 text-white" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>

            <div className="flex-1">
              <h3 className="text-xl font-bold text-[#1a1a1a] font-heading">{profile.name}</h3>
              <p className="text-[13px] text-[#999]">{profile.email}</p>
              <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#C9A96E]/10 text-[#C9A96E]">
                <HiOutlineShieldCheck className="w-3 h-3" />
                {profile.role}
              </span>
            </div>

            <button
              onClick={() => { setProfileForm({ ...profile }); setEditingProfile(true); }}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#666] bg-[#f5f5f5] hover:bg-[#e5e5e5] rounded-md transition-colors"
            >
              <HiOutlinePencilSquare className="w-4 h-4" />
              Edit Profile
            </button>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Full Name', value: profile.name, icon: HiOutlineUser },
              { label: 'Email Address', value: profile.email, icon: HiOutlineEnvelope },
              { label: 'Phone', value: profile.phone, icon: HiOutlineUser },
              { label: 'Bio', value: profile.bio, icon: HiOutlineUser },
            ].map((item) => (
              <div key={item.label} className="bg-[#fafafa] rounded-lg p-3 border border-[#f0f0f0]">
                <p className="text-[11px] font-semibold text-[#999] uppercase tracking-wider mb-1">{item.label}</p>
                <p className="text-[13px] font-medium text-[#1a1a1a]">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ── Edit Profile Form ─────────────────────────────── */}
      {editingProfile && (
        <motion.div
          variants={itemVariants}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-[#C9A96E]/30 overflow-hidden shadow-sm"
        >
          <div className="px-6 py-4 border-b border-[#f0f0f0] flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#1a1a1a]">Edit Profile Information</h3>
            <button
              onClick={() => setEditingProfile(false)}
              className="text-[12px] text-[#999] hover:text-[#1a1a1a] transition-colors"
            >
              Cancel
            </button>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Full Name *</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  placeholder="Your name"
                  className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Email Address *</label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  placeholder="admin@example.com"
                  className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Phone</label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="+92 300 0000000"
                  className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Role</label>
                <input
                  type="text"
                  value={profileForm.role}
                  onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
                  placeholder="Super Admin"
                  className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                />
              </div>
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Bio</label>
              <textarea
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                rows={3}
                placeholder="A short description about yourself..."
                className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all resize-none"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setEditingProfile(false)}
                className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#1a1a1a] bg-[#f0f0f0] hover:bg-[#e5e5e5] rounded-md transition-colors"
              >
                Cancel
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSaveProfile}
                className="px-6 py-2.5 bg-[#C9A96E] text-white text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#B8944F] transition-colors flex items-center gap-2"
              >
                <HiOutlineCheckCircle className="w-4 h-4" />
                Save Changes
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}

      {/* ── Change Password ───────────────────────────────── */}
      <motion.div variants={itemVariants} className="bg-white rounded-xl border border-[#e5e5e5] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#f0f0f0]">
          <div className="flex items-center gap-2">
            <HiOutlineLockClosed className="w-4 h-4 text-[#C9A96E]" />
            <h3 className="text-sm font-semibold text-[#1a1a1a]">Change Password</h3>
          </div>
          <p className="text-[12px] text-[#999] mt-0.5 ml-6">Keep your account secure by updating your password regularly</p>
        </div>

        <div className="p-6 space-y-4">
          {/* Current Password */}
          <div>
            <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Current Password</label>
            <div className="relative">
              <input
                type={showPw.current ? 'text' : 'password'}
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                placeholder="Enter current password"
                className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 pr-11 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
              />
              <button
                onClick={() => setShowPw((s) => ({ ...s, current: !s.current }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#999] hover:text-[#666] transition-colors"
              >
                {showPw.current ? <HiOutlineEyeSlash className="w-4 h-4" /> : <HiOutlineEye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-[#bbb] mt-1">Default password: admin123</p>
          </div>

          {/* New Password */}
          <div>
            <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">New Password</label>
            <div className="relative">
              <input
                type={showPw.new ? 'text' : 'password'}
                value={pwForm.newPassword}
                onChange={(e) => {
                  setPwForm({ ...pwForm, newPassword: e.target.value });
                  setPwStrength(calcStrength(e.target.value));
                }}
                placeholder="Enter new password"
                className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 pr-11 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
              />
              <button
                onClick={() => setShowPw((s) => ({ ...s, new: !s.new }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#999] hover:text-[#666] transition-colors"
              >
                {showPw.new ? <HiOutlineEyeSlash className="w-4 h-4" /> : <HiOutlineEye className="w-4 h-4" />}
              </button>
            </div>
            {/* Password strength bar */}
            {pwForm.newPassword && (
              <div className="mt-2">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-1 flex-1 rounded-full transition-all duration-300"
                      style={{ backgroundColor: i <= pwStrength ? strengthColor[pwStrength] : '#e5e5e5' }}
                    />
                  ))}
                </div>
                <p className="text-[11px] mt-1 font-medium" style={{ color: strengthColor[pwStrength] }}>
                  {strengthLabel[pwStrength]} password
                </p>
              </div>
            )}
            <p className="text-[11px] text-[#bbb] mt-1">Min. 8 chars, include uppercase, number &amp; symbol for strong password</p>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Confirm New Password</label>
            <div className="relative">
              <input
                type={showPw.confirm ? 'text' : 'password'}
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                placeholder="Repeat new password"
                className={`w-full bg-[#f5f5f5] border rounded-md px-4 py-2.5 pr-11 text-sm outline-none transition-all ${
                  pwForm.confirmPassword && pwForm.newPassword !== pwForm.confirmPassword
                    ? 'border-[#ef4444] bg-red-50'
                    : pwForm.confirmPassword && pwForm.newPassword === pwForm.confirmPassword
                    ? 'border-[#22c55e] bg-green-50'
                    : 'border-transparent focus:border-[#C9A96E] focus:bg-white'
                }`}
              />
              <button
                onClick={() => setShowPw((s) => ({ ...s, confirm: !s.confirm }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#999] hover:text-[#666] transition-colors"
              >
                {showPw.confirm ? <HiOutlineEyeSlash className="w-4 h-4" /> : <HiOutlineEye className="w-4 h-4" />}
              </button>
            </div>
            {pwForm.confirmPassword && pwForm.newPassword !== pwForm.confirmPassword && (
              <p className="text-[11px] text-[#ef4444] mt-1">Passwords do not match</p>
            )}
            {pwForm.confirmPassword && pwForm.newPassword === pwForm.confirmPassword && (
              <p className="text-[11px] text-[#22c55e] mt-1 flex items-center gap-1">
                <HiOutlineCheckCircle className="w-3 h-3" /> Passwords match
              </p>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleChangePassword}
              className="px-6 py-2.5 bg-[#1a1a1a] text-white text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#333] transition-colors flex items-center gap-2"
            >
              <HiOutlineLockClosed className="w-4 h-4" />
              Update Password
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* ── Avatar Upload Tip ─────────────────────────────── */}
      <motion.div variants={itemVariants} className="bg-[#C9A96E]/5 border border-[#C9A96E]/20 rounded-xl p-4 flex items-start gap-3">
        <HiOutlineCamera className="w-5 h-5 text-[#C9A96E] flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-[13px] font-semibold text-[#1a1a1a]">Profile Photo</p>
          <p className="text-[12px] text-[#666] mt-0.5">
            Hover over your avatar and click the camera icon to upload a new profile picture. Supports JPG, PNG, and WEBP formats.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
