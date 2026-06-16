import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineXMark,
  HiOutlinePhoto,
} from 'react-icons/hi2';
import { getCategories, createCategory, updateCategory, deleteCategory, uploadProductImage } from '../../services/productService';
import toast from 'react-hot-toast';

const emptyCategory = {
  id: '',
  name: '',
  slug: '',
  description: '',
  image: '',
  productCount: 0,
};

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({ ...emptyCategory });
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const data = await getCategories();
      setCategories(data || []);
    } catch (err) {
      toast.error('Failed to load categories');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const generateSlug = (name) =>
    name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').trim();

  const openAdd = () => {
    setEditing(null);
    setFormData({ ...emptyCategory, id: `cat-${Date.now()}` });
    setShowModal(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setFormData({ ...cat });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this category? Products in it won\'t be removed.')) {
      try {
        await deleteCategory(id);
        toast.success('Category deleted');
        fetchCategories();
      } catch (err) {
        toast.error('Failed to delete category');
      }
    }
  };

  const handleSave = async () => {
    if (!formData.name) {
      toast.error('Category name is required');
      return;
    }
    
    setIsSaving(true);
    try {
      const data = {
        name: formData.name,
        slug: formData.slug || generateSlug(formData.name),
        description: formData.description,
        image_url: formData.image,
      };

      if (editing && editing.id && !editing.id.toString().startsWith('cat-')) {
        await updateCategory(editing.id, data);
        toast.success('Category updated');
      } else {
        await createCategory(data);
        toast.success('Category created');
      }
      setShowModal(false);
      fetchCategories();
    } catch (err) {
      toast.error(err.message || 'Failed to save category');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#1a1a1a]">Categories</h2>
          <p className="text-[13px] text-[#999]">{categories.length} categories</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C9A96E] text-white text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#D4B978] transition-colors cursor-pointer"
        >
          <HiOutlinePlus className="w-4 h-4" />
          Add Category
        </motion.button>
      </div>

      {/* Category Cards */}
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="w-8 h-8 border-2 border-slate-300 border-t-[#C9A96E] rounded-full animate-spin" />
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center text-[#999] py-12">No categories found.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <motion.div
              key={cat.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-lg border border-[#e5e5e5] overflow-hidden hover:shadow-md transition-shadow group"
            >
              <div className="h-36 bg-[#f5f5f5] relative overflow-hidden">
                {cat.image_url || cat.image ? (
                  <img
                    src={cat.image_url || cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => (e.target.style.display = 'none')}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <HiOutlinePhoto className="w-10 h-10 text-[#ccc]" />
                  </div>
                )}
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEdit(cat)}
                    className="p-1.5 bg-white/90 rounded-md text-[#666] hover:text-[#C9A96E] shadow-sm transition-colors cursor-pointer"
                  >
                    <HiOutlinePencilSquare className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="p-1.5 bg-white/90 rounded-md text-[#666] hover:text-[#ef4444] shadow-sm transition-colors cursor-pointer"
                  >
                    <HiOutlineTrash className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-[14px] font-semibold text-[#1a1a1a]">{cat.name}</h3>
                  <span className="text-[11px] font-medium text-[#C9A96E] bg-[#C9A96E]/10 px-2 py-0.5 rounded">
                    {cat.productCount || 0} products
                  </span>
                </div>
                <p className="text-[12px] text-[#999] font-mono mb-1">/{cat.slug}</p>
                {cat.description && (
                  <p className="text-[12px] text-[#666] line-clamp-2 mt-1">{cat.description}</p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50"
              onClick={() => setShowModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              className="relative w-full max-w-md bg-white rounded-lg shadow-strong z-10"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5e5e5]">
                <h2 className="text-lg font-semibold text-[#1a1a1a] font-heading">
                  {editing ? 'Edit Category' : 'Add Category'}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-1 text-[#999] hover:text-[#1a1a1a] transition-colors"
                >
                  <HiOutlineXMark className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        name: e.target.value,
                        slug: generateSlug(e.target.value),
                      })
                    }
                    placeholder="Category name"
                    className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Slug</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm font-mono text-[#666] outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    placeholder="Brief description..."
                    className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">Category Image</label>
                  <div className="flex items-center gap-3">
                    <label className={`cursor-pointer inline-flex items-center justify-center px-4 py-2.5 bg-[#f5f5f5] text-[#1a1a1a] text-sm font-medium rounded-md hover:bg-[#e5e5e5] transition-colors ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden"
                        onChange={async (e) => {
                          if (e.target.files && e.target.files[0]) {
                            setIsUploading(true);
                            try {
                              const url = await uploadProductImage(e.target.files[0]);
                              setFormData({ ...formData, image: url });
                              toast.success('Image uploaded!');
                            } catch (err) {
                              toast.error('Upload failed');
                            } finally {
                              setIsUploading(false);
                            }
                          }
                        }}
                      />
                      {isUploading ? 'Uploading...' : 'Upload Image'}
                    </label>
                    <span className="text-xs text-[#999]">or</span>
                    <input
                      type="text"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      placeholder="Paste image URL..."
                      className="flex-1 bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                    />
                  </div>
                  {formData.image && (
                    <div className="mt-3 w-full h-32 rounded-md bg-[#f5f5f5] overflow-hidden border border-[#e5e5e5]">
                      <img
                        src={formData.image}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => (e.target.style.display = 'none')}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#e5e5e5] bg-white">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#666] hover:text-[#1a1a1a] bg-[#f0f0f0] hover:bg-[#e5e5e5] border border-[#d5d5d5] rounded-md transition-colors"
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-[#1a1a1a] text-white text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#333] transition-colors cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : editing ? 'Update' : 'Create'}
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
