import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineArrowUpTray,
  HiOutlineMagnifyingGlass,
  HiOutlineTrash,
  HiOutlineXMark,
  HiOutlinePhoto,
  HiOutlineVideoCamera,
  HiOutlineClipboard,
  HiOutlineCheckCircle,
  HiOutlineFunnel,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';

const demoMedia = [
  { id: 1, name: 'hero-summer-2026.png', type: 'image', url: '/images/banners/hero-summer-2026.png', size: '2.4 MB', dimensions: '1920x1080', uploadedAt: '2026-06-01' },
  { id: 2, name: 'hero-essentials.png', type: 'image', url: '/images/banners/hero-essentials.png', size: '1.8 MB', dimensions: '1920x1080', uploadedAt: '2026-05-20' },
  { id: 3, name: 'hero-sale.png', type: 'image', url: '/images/banners/hero-sale.png', size: '2.1 MB', dimensions: '1920x1080', uploadedAt: '2026-05-15' },
  { id: 4, name: 'classic-heritage-polo.png', type: 'image', url: '/images/products/classic-heritage-polo.png', size: '450 KB', dimensions: '800x1000', uploadedAt: '2026-01-15' },
  { id: 5, name: 'midnight-noir-hoodie.png', type: 'image', url: '/images/products/midnight-noir-hoodie.png', size: '520 KB', dimensions: '800x1000', uploadedAt: '2026-02-20' },
  { id: 6, name: 'ivory-luxe-tee.png', type: 'image', url: '/images/products/ivory-luxe-tee.png', size: '380 KB', dimensions: '800x1000', uploadedAt: '2026-03-05' },
  { id: 7, name: 'urban-shadow-jacket.png', type: 'image', url: '/images/products/urban-shadow-jacket.png', size: '610 KB', dimensions: '800x1000', uploadedAt: '2026-01-28' },
  { id: 8, name: 'obsidian-comfort-joggers.png', type: 'image', url: '/images/products/obsidian-comfort-joggers.png', size: '490 KB', dimensions: '800x1000', uploadedAt: '2026-02-10' },
  { id: 9, name: 'mens-collection.png', type: 'image', url: '/images/categories/mens-collection.png', size: '680 KB', dimensions: '600x600', uploadedAt: '2026-01-10' },
  { id: 10, name: 'womens-collection.png', type: 'image', url: '/images/categories/womens-collection.png', size: '720 KB', dimensions: '600x600', uploadedAt: '2026-01-10' },
  { id: 11, name: 'unisex.png', type: 'image', url: '/images/categories/unisex.png', size: '550 KB', dimensions: '600x600', uploadedAt: '2026-01-10' },
  { id: 12, name: 'brand-promo.mp4', type: 'video', url: '/videos/brand-promo.mp4', size: '15.2 MB', dimensions: '1920x1080', uploadedAt: '2026-04-10' },
];

export default function MediaLibrary() {
  const [media, setMedia] = useState(demoMedia);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    return media.filter((m) => {
      const matchesSearch = !search || m.name.toLowerCase().includes(search.toLowerCase());
      const matchesType = filterType === 'all' || m.type === filterType;
      return matchesSearch && matchesType;
    });
  }, [media, search, filterType]);

  const handleDelete = (id) => {
    if (window.confirm('Delete this media file permanently?')) {
      setMedia((prev) => prev.filter((m) => m.id !== id));
      if (selectedItem?.id === id) setSelectedItem(null);
      toast.success('File deleted');
    }
  };

  const copyUrl = (url) => {
    navigator.clipboard.writeText(window.location.origin + url);
    setCopied(true);
    toast.success('URL copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUpload = () => {
    const newItem = {
      id: Date.now(),
      name: `upload-${Date.now()}.png`,
      type: 'image',
      url: '/images/placeholder.png',
      size: '256 KB',
      dimensions: '800x600',
      uploadedAt: new Date().toISOString().split('T')[0],
    };
    setMedia((prev) => [newItem, ...prev]);
    toast.success('File uploaded (demo mode)');
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#1a1a1a]">Media Library</h2>
          <p className="text-[13px] text-[#999]">{media.length} files</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleUpload}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C9A96E] text-white text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#D4B978] transition-colors cursor-pointer"
        >
          <HiOutlineArrowUpTray className="w-4 h-4" />
          Upload Files
        </motion.button>
      </div>

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
          dragActive
            ? 'border-[#C9A96E] bg-[#C9A96E]/5'
            : 'border-[#e5e5e5] bg-white hover:border-[#C9A96E]/50'
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleUpload();
        }}
      >
        <HiOutlineArrowUpTray className="w-8 h-8 text-[#999] mx-auto mb-2" />
        <p className="text-sm text-[#666]">Drag & drop files here</p>
        <p className="text-[11px] text-[#999] mt-1">PNG, JPG, GIF, MP4 up to 10MB</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-[#e5e5e5] p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999]" />
            <input
              type="text"
              placeholder="Search files..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#f5f5f5] border border-transparent rounded-md pl-9 pr-4 py-2.5 text-sm outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
            />
          </div>
          <div className="flex gap-2">
            {['all', 'image', 'video'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-2 text-[12px] font-semibold uppercase tracking-wider rounded-md transition-colors ${
                  filterType === type
                    ? 'bg-[#1a1a1a] text-white'
                    : 'text-[#666] hover:bg-[#f5f5f5]'
                }`}
              >
                {type === 'all' ? 'All' : type === 'image' ? 'Images' : 'Videos'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Media Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
        {filtered.map((item) => (
          <motion.div
            key={item.id}
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`group relative bg-white rounded-lg border overflow-hidden cursor-pointer transition-all hover:shadow-md ${
              selectedItem?.id === item.id
                ? 'border-[#C9A96E] ring-2 ring-[#C9A96E]/20'
                : 'border-[#e5e5e5]'
            }`}
            onClick={() => setSelectedItem(item)}
          >
            <div className="aspect-square bg-[#f5f5f5] relative overflow-hidden">
              {item.type === 'image' ? (
                <img
                  src={item.url}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <HiOutlineVideoCamera className="w-8 h-8 text-[#ccc]" />
                </div>
              )}

              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(item.id);
                  }}
                  className="p-2 bg-white/90 rounded-full text-[#ef4444] hover:bg-white transition-colors"
                >
                  <HiOutlineTrash className="w-4 h-4" />
                </button>
              </div>

              {/* Type badge */}
              {item.type === 'video' && (
                <span className="absolute top-2 left-2 bg-black/60 text-white text-[9px] font-bold uppercase px-1.5 py-0.5 rounded">
                  Video
                </span>
              )}
            </div>
            <div className="p-2">
              <p className="text-[11px] font-medium text-[#1a1a1a] truncate">{item.name}</p>
              <p className="text-[10px] text-[#999]">{item.size}</p>
            </div>
          </motion.div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full py-16 text-center">
            <HiOutlinePhoto className="w-12 h-12 text-[#ccc] mx-auto mb-3" />
            <p className="text-sm text-[#999]">No media files found</p>
          </div>
        )}
      </div>

      {/* Detail Panel */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50"
              onClick={() => setSelectedItem(null)}
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              className="relative w-full max-w-lg bg-white rounded-lg shadow-strong z-10"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5e5e5]">
                <h2 className="text-lg font-semibold text-[#1a1a1a] font-heading">File Details</h2>
                <button onClick={() => setSelectedItem(null)} className="p-1 text-[#999] hover:text-[#1a1a1a]">
                  <HiOutlineXMark className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                {/* Preview */}
                <div className="aspect-video bg-[#f5f5f5] rounded-lg overflow-hidden">
                  {selectedItem.type === 'image' ? (
                    <img
                      src={selectedItem.url}
                      alt={selectedItem.name}
                      className="w-full h-full object-contain"
                      onError={(e) => (e.target.style.display = 'none')}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <HiOutlineVideoCamera className="w-12 h-12 text-[#ccc]" />
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="space-y-3">
                  {[
                    { label: 'Filename', value: selectedItem.name },
                    { label: 'Type', value: selectedItem.type },
                    { label: 'Size', value: selectedItem.size },
                    { label: 'Dimensions', value: selectedItem.dimensions },
                    { label: 'Uploaded', value: selectedItem.uploadedAt },
                  ].map((d) => (
                    <div key={d.label} className="flex items-center justify-between">
                      <span className="text-[12px] text-[#999]">{d.label}</span>
                      <span className="text-[13px] font-medium text-[#1a1a1a]">{d.value}</span>
                    </div>
                  ))}
                </div>

                {/* URL */}
                <div>
                  <label className="block text-[12px] text-[#999] mb-1">File URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={selectedItem.url}
                      className="flex-1 bg-[#f5f5f5] border border-[#e5e5e5] rounded-md px-3 py-2 text-sm font-mono text-[#666] outline-none"
                    />
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => copyUrl(selectedItem.url)}
                      className="px-3 py-2 bg-[#1a1a1a] text-white rounded-md hover:bg-[#333] transition-colors cursor-pointer"
                    >
                      {copied ? (
                        <HiOutlineCheckCircle className="w-4 h-4 text-[#22c55e]" />
                      ) : (
                        <HiOutlineClipboard className="w-4 h-4" />
                      )}
                    </motion.button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between px-6 py-4 border-t border-[#e5e5e5] bg-[#fafafa]">
                <button
                  onClick={() => handleDelete(selectedItem.id)}
                  className="text-xs font-medium text-[#ef4444] hover:text-[#dc2626] transition-colors"
                >
                  Delete File
                </button>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#666] border border-[#e5e5e5] rounded-md hover:text-[#1a1a1a] transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
