import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineMagnifyingGlass,
  HiOutlineXMark,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlinePhoto,
  HiOutlineArrowUpTray,
} from 'react-icons/hi2';
import { getProducts, createProduct, updateProduct, deleteProduct, uploadProductImage, getCategories } from '../../services/productService';
import toast from 'react-hot-toast';

const ITEMS_PER_PAGE = 6;

const emptyProduct = {
  id: '',
  name: '',
  slug: '',
  description: '',
  price: '',
  discountPrice: '',
  category: '',
  categorySlug: '',
  sizes: [
    { size: 'S', stock: 0, enabled: true },
    { size: 'M', stock: 0, enabled: true },
    { size: 'L', stock: 0, enabled: true },
    { size: 'XL', stock: 0, enabled: true },
    { size: 'XXL', stock: 0, enabled: false },
  ],
  images: [],
  tags: '',
  isFeatured: false,
  sku: '',
  material: '',
  careInstructions: '',
  metaTitle: '',
  metaDescription: '',
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({ ...emptyProduct });
  const [dragActive, setDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const { data } = await getProducts({ limit: 1000 }); // fetch all for admin
      // Ensure sizes have enabled boolean
      const formatted = (data || []).map((p) => ({
        ...p,
        sizes: p.sizes?.length ? p.sizes.map(s => ({...s, enabled: s.stock !== undefined})) : emptyProduct.sizes,
        tags: p.tags?.join(', ') || '',
        metaTitle: p.metaTitle || p.name || '',
        metaDescription: p.metaDescription || p.description?.slice(0, 160) || '',
      }));
      setProducts(formatted);
      
      const catsData = await getCategories();
      setCategories(catsData || []);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Filter & Search
  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku?.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = !filterCategory || p.category === filterCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, filterCategory]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Helpers
  const generateSlug = (name) =>
    name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();

  const getTotalStock = (sizes) =>
    sizes.filter((s) => s.enabled).reduce((sum, s) => sum + (parseInt(s.stock) || 0), 0);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      ...emptyProduct,
      id: `prod-${Date.now()}`,
    });
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({ ...product });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(id);
        toast.success('Product deleted successfully');
        fetchProducts();
      } catch (err) {
        toast.error('Failed to delete product');
      }
    }
  };

  const handleSave = async () => {
    if (!formData.name || !formData.price) {
      toast.error('Name and price are required');
      return;
    }

    setIsSaving(true);
    try {
      const productData = {
        name: formData.name,
        slug: formData.slug || generateSlug(formData.name),
        description: formData.description,
        price: parseFloat(formData.price),
        discount_price: formData.discountPrice ? parseFloat(formData.discountPrice) : null,
        category: formData.category,
        category_slug: formData.categorySlug,
        sizes: formData.sizes.filter(s => s.enabled).map(({ size, stock }) => ({ size, stock })),
        images: formData.images,
        tags: formData.tags ? formData.tags.split(',').map(t => t.trim()) : [],
        is_featured: formData.isFeatured,
        sku: formData.sku,
        material: formData.material,
        care_instructions: formData.careInstructions,
        meta_title: formData.metaTitle,
        meta_description: formData.metaDescription,
      };

      if (editingProduct && editingProduct.id && !editingProduct.id.toString().startsWith('prod-')) {
        await updateProduct(editingProduct.id, productData);
        toast.success('Product updated successfully');
      } else {
        await createProduct(productData);
        toast.success('Product created successfully');
      }

      setShowModal(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.message || 'Failed to save product');
    } finally {
      setIsSaving(false);
    }
  };

  const handleNameChange = (name) => {
    setFormData((prev) => ({
      ...prev,
      name,
      slug: generateSlug(name),
      metaTitle: prev.metaTitle === prev.name || !prev.metaTitle ? name : prev.metaTitle,
    }));
  };

  const handleSizeChange = (index, field, value) => {
    setFormData((prev) => {
      const newSizes = [...prev.sizes];
      newSizes[index] = { ...newSizes[index], [field]: field === 'stock' ? parseInt(value) || 0 : value };
      return { ...prev, sizes: newSizes };
    });
  };

  const handleCategoryChange = (catName) => {
    const cat = categories.find((c) => c.name === catName);
    setFormData((prev) => ({
      ...prev,
      category: catName,
      categorySlug: cat?.slug || generateSlug(catName),
    }));
  };

  return (
    <div className="space-y-4">
      {/* ── Header ────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#1a1a1a]">Products</h2>
          <p className="text-[13px] text-[#999]">{products.length} total products</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C9A96E] text-white text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#D4B978] transition-colors cursor-pointer"
        >
          <HiOutlinePlus className="w-4 h-4" />
          Add New Product
        </motion.button>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="w-8 h-8 border-2 border-slate-300 border-t-[#C9A96E] rounded-full animate-spin" />
        </div>
      )}

      {!isLoading && (
        <>
          {/* ── Filters ───────────────────────────────────────────── */}
      <div className="bg-white rounded-lg border border-[#e5e5e5] p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999]" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-[#f5f5f5] border border-transparent rounded-md pl-9 pr-4 py-2.5 text-sm text-[#1a1a1a] placeholder:text-[#999] outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => {
              setFilterCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-[#f5f5f5] border border-transparent rounded-md px-3 py-2.5 text-sm text-[#666] outline-none focus:border-[#C9A96E] focus:bg-white transition-all cursor-pointer"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id || c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Product Table ─────────────────────────────────────── */}
      <div className="bg-white rounded-lg border border-[#e5e5e5] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#fafafa] border-b border-[#e5e5e5]">
                <th className="text-left text-[11px] font-semibold text-[#999] uppercase tracking-wider px-5 py-3">
                  Product
                </th>
                <th className="text-left text-[11px] font-semibold text-[#999] uppercase tracking-wider px-5 py-3 hidden md:table-cell">
                  Category
                </th>
                <th className="text-left text-[11px] font-semibold text-[#999] uppercase tracking-wider px-5 py-3">
                  Price
                </th>
                <th className="text-left text-[11px] font-semibold text-[#999] uppercase tracking-wider px-5 py-3 hidden sm:table-cell">
                  Stock
                </th>
                <th className="text-left text-[11px] font-semibold text-[#999] uppercase tracking-wider px-5 py-3 hidden lg:table-cell">
                  Status
                </th>
                <th className="text-right text-[11px] font-semibold text-[#999] uppercase tracking-wider px-5 py-3">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((product) => {
                const stock = getTotalStock(product.sizes);
                return (
                  <tr
                    key={product.id}
                    className="border-t border-[#f0f0f0] hover:bg-[#fafafa] transition-colors"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-md bg-[#f5f5f5] overflow-hidden flex-shrink-0">
                          {product.images?.[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div className="w-full h-full items-center justify-center hidden">
                            <HiOutlinePhoto className="w-4 h-4 text-[#ccc]" />
                          </div>
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-medium text-[#1a1a1a] truncate max-w-[200px]">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-[#999] font-mono">{product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 hidden md:table-cell">
                      <span className="text-[13px] text-[#666]">{product.category}</span>
                    </td>
                    <td className="px-5 py-3">
                      <div>
                        <span className="text-[13px] font-semibold text-[#1a1a1a]">
                          ₨{parseFloat(product.discountPrice || product.price).toFixed(2)}
                        </span>
                        {product.discountPrice && (
                          <span className="text-[11px] text-[#999] line-through ml-1">
                            ₨{parseFloat(product.price).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 hidden sm:table-cell">
                      <span
                        className={`text-[13px] font-medium ${
                          stock > 10 ? 'text-[#22c55e]' : stock > 0 ? 'text-[#f59e0b]' : 'text-[#ef4444]'
                        }`}
                      >
                        {stock} units
                      </span>
                    </td>
                    <td className="px-5 py-3 hidden lg:table-cell">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-sm ${
                          product.isFeatured
                            ? 'bg-[#C9A96E]/10 text-[#C9A96E]'
                            : 'bg-[#f5f5f5] text-[#999]'
                        }`}
                      >
                        {product.isFeatured ? 'Featured' : 'Standard'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEditModal(product)}
                          className="p-2 text-[#666] hover:text-[#C9A96E] hover:bg-[#C9A96E]/5 rounded-md transition-colors"
                          title="Edit"
                        >
                          <HiOutlinePencilSquare className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-[#666] hover:text-[#ef4444] hover:bg-[#ef4444]/5 rounded-md transition-colors"
                          title="Delete"
                        >
                          <HiOutlineTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paginated.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center text-[#999] text-sm">
                    No products found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-[#e5e5e5] bg-[#fafafa]">
            <span className="text-[12px] text-[#999]">
              Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–
              {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-md text-[#666] hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <HiOutlineChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i + 1}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-8 h-8 text-xs font-medium rounded-md transition-colors ${
                    currentPage === i + 1
                      ? 'bg-[#1a1a1a] text-white'
                      : 'text-[#666] hover:bg-white'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-md text-[#666] hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <HiOutlineChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
      </>
      )}

      {/* ── Add/Edit Product Modal ────────────────────────────── */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-8 overflow-y-auto">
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
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-3xl bg-white rounded-lg shadow-strong z-10 mb-8"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5e5e5]">
                <h2 className="text-lg font-semibold text-[#1a1a1a] font-heading">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-1 text-[#999] hover:text-[#1a1a1a] transition-colors"
                >
                  <HiOutlineXMark className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="Enter product name"
                      className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                      Slug
                    </label>
                    <input
                      type="text"
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      placeholder="auto-generated-slug"
                      className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm text-[#666] outline-none focus:border-[#C9A96E] focus:bg-white transition-all font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    placeholder="Describe your product..."
                    className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all resize-none"
                  />
                </div>

                {/* Price & Category */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                      Price (₨) *
                    </label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                      Discount Price (₨)
                    </label>
                    <input
                      type="number"
                      value={formData.discountPrice || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, discountPrice: e.target.value })
                      }
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                      Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all cursor-pointer"
                    >
                      <option value="" disabled>Select category</option>
                      {categories.map((c) => (
                        <option key={c.id || c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Sizes & Stock */}
                <div>
                  <label className="block text-[13px] font-medium text-[#1a1a1a] mb-2">
                    Sizes & Stock
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {formData.sizes.map((s, i) => (
                      <div
                        key={s.size}
                        className={`border rounded-md p-3 transition-colors ${
                          s.enabled
                            ? 'border-[#C9A96E]/30 bg-[#C9A96E]/5'
                            : 'border-[#e5e5e5] bg-[#fafafa]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-bold text-[#1a1a1a]">{s.size}</span>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={s.enabled}
                              onChange={(e) => handleSizeChange(i, 'enabled', e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-8 h-[18px] bg-[#e5e5e5] peer-checked:bg-[#C9A96E] rounded-full transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-[14px] after:w-[14px] after:transition-all peer-checked:after:translate-x-[14px]" />
                          </label>
                        </div>
                        {s.enabled && (
                          <input
                            type="number"
                            value={s.stock}
                            onChange={(e) => handleSizeChange(i, 'stock', e.target.value)}
                            min="0"
                            placeholder="0"
                            className="w-full bg-white border border-[#e5e5e5] rounded px-2 py-1.5 text-xs text-center outline-none focus:border-[#C9A96E] transition-colors"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Image Upload */}
                <div>
                  <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                    Images
                  </label>
                  <label
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors block cursor-pointer ${
                      dragActive
                        ? 'border-[#C9A96E] bg-[#C9A96E]/5'
                        : 'border-[#e5e5e5] bg-[#fafafa] hover:border-[#C9A96E]/50'
                    } ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={async (e) => {
                      e.preventDefault();
                      setDragActive(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        setIsUploading(true);
                        try {
                          const url = await uploadProductImage(e.dataTransfer.files[0]);
                          setFormData(prev => ({ ...prev, images: [...prev.images, url] }));
                          toast.success('Image uploaded!');
                        } catch (err) {
                          toast.error('Image upload failed');
                        } finally {
                          setIsUploading(false);
                        }
                      }
                    }}
                  >
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={async (e) => {
                        if (e.target.files && e.target.files[0]) {
                          setIsUploading(true);
                          try {
                            const url = await uploadProductImage(e.target.files[0]);
                            setFormData(prev => ({ ...prev, images: [...prev.images, url] }));
                            toast.success('Image uploaded!');
                          } catch (err) {
                            toast.error('Image upload failed');
                          } finally {
                            setIsUploading(false);
                          }
                        }
                      }} 
                    />
                    {isUploading ? (
                      <div className="w-8 h-8 border-2 border-[#e5e5e5] border-t-[#C9A96E] rounded-full animate-spin mx-auto mb-2" />
                    ) : (
                      <HiOutlineArrowUpTray className="w-8 h-8 text-[#999] mx-auto mb-2" />
                    )}
                    <p className="text-sm text-[#666]">
                      {isUploading ? 'Uploading...' : 'Drag & drop images here'}
                    </p>
                    <p className="text-[11px] text-[#999] mt-1">or click to browse</p>
                  </label>
                  {formData.images?.length > 0 && (
                    <div className="flex gap-2 mt-3">
                      {formData.images.map((img, i) => (
                        <div key={i} className="w-16 h-16 rounded-md bg-[#f5f5f5] overflow-hidden">
                          <img src={img} alt="" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Additional Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                      SKU
                    </label>
                    <input
                      type="text"
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      placeholder="ORV-XXX-000"
                      className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                      Tags
                    </label>
                    <input
                      type="text"
                      value={formData.tags}
                      onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                      placeholder="best-seller, essentials"
                      className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                      Material
                    </label>
                    <input
                      type="text"
                      value={formData.material}
                      onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                      placeholder="100% Cotton"
                      className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                      Care Instructions
                    </label>
                    <input
                      type="text"
                      value={formData.careInstructions}
                      onChange={(e) =>
                        setFormData({ ...formData, careInstructions: e.target.value })
                      }
                      placeholder="Machine wash cold"
                      className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* Featured Toggle */}
                <div className="flex items-center justify-between p-4 bg-[#fafafa] rounded-lg border border-[#e5e5e5]">
                  <div>
                    <p className="text-[13px] font-medium text-[#1a1a1a]">Featured Product</p>
                    <p className="text-[11px] text-[#999]">Display on homepage</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isFeatured}
                      onChange={(e) =>
                        setFormData({ ...formData, isFeatured: e.target.checked })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-10 h-5 bg-[#e5e5e5] peer-checked:bg-[#C9A96E] rounded-full transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
                  </label>
                </div>

                {/* SEO Fields */}
                <div className="border-t border-[#e5e5e5] pt-5">
                  <h3 className="text-[13px] font-semibold text-[#1a1a1a] mb-3 uppercase tracking-wider">
                    SEO Settings
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                        Meta Title
                      </label>
                      <input
                        type="text"
                        value={formData.metaTitle}
                        onChange={(e) =>
                          setFormData({ ...formData, metaTitle: e.target.value })
                        }
                        placeholder="Product meta title"
                        className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
                      />
                      <p className="text-[11px] text-[#999] mt-1">
                        {formData.metaTitle?.length || 0}/60 characters
                      </p>
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium text-[#1a1a1a] mb-1.5">
                        Meta Description
                      </label>
                      <textarea
                        value={formData.metaDescription}
                        onChange={(e) =>
                          setFormData({ ...formData, metaDescription: e.target.value })
                        }
                        rows={2}
                        placeholder="Product meta description"
                        className="w-full bg-[#f5f5f5] border border-transparent rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all resize-none"
                      />
                      <p className="text-[11px] text-[#999] mt-1">
                        {formData.metaDescription?.length || 0}/160 characters
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#e5e5e5] bg-white">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#1a1a1a] hover:text-white bg-[#e0e0e0] hover:bg-[#C9A96E] border border-[#d5d5d5] rounded-md transition-colors"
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
                  {isSaving ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
