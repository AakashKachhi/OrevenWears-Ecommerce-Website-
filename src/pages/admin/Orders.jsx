import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineMagnifyingGlass,
  HiOutlineXMark,
  HiOutlineEye,
  HiOutlineChevronDown,
  HiOutlinePrinter,
  HiOutlineChatBubbleBottomCenterText,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';

import { getOrders, updateOrderStatus } from '../../services/orderService';

const statusTabs = ['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

const statusColors = {
  pending: { bg: 'bg-[#f59e0b]/10', text: 'text-[#f59e0b]', dot: 'bg-[#f59e0b]' },
  confirmed: { bg: 'bg-[#3b82f6]/10', text: 'text-[#3b82f6]', dot: 'bg-[#3b82f6]' },
  processing: { bg: 'bg-[#8b5cf6]/10', text: 'text-[#8b5cf6]', dot: 'bg-[#8b5cf6]' },
  shipped: { bg: 'bg-[#06b6d4]/10', text: 'text-[#06b6d4]', dot: 'bg-[#06b6d4]' },
  delivered: { bg: 'bg-[#22c55e]/10', text: 'text-[#22c55e]', dot: 'bg-[#22c55e]' },
  cancelled: { bg: 'bg-[#ef4444]/10', text: 'text-[#ef4444]', dot: 'bg-[#ef4444]' },
};

const allStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const data = await getOrders();
      setOrders(data || []);
    } catch (err) {
      toast.error('Failed to load orders');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchesTab = activeTab === 'all' || o.status === activeTab;
      const matchesSearch =
        !search ||
        o.id.toLowerCase().includes(search.toLowerCase()) ||
        o.customer.fullName.toLowerCase().includes(search.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [orders, activeTab, search]);

  const handleUpdateStatus = async () => {
    if (!newStatus || !selectedOrder) return;
    
    setIsUpdating(true);
    try {
      const res = await updateOrderStatus(selectedOrder.id, newStatus, statusNote);
      if (res.success) {
        toast.success(`Order status updated to ${newStatus}`);
        setNewStatus('');
        setStatusNote('');
        setSelectedOrder(null);
        fetchOrders();
      } else {
        toast.error(res.error || 'Failed to update order status');
      }
    } catch (err) {
      toast.error('An error occurred');
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePrintInvoice = (order) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('Pop-up blocked! Please allow pop-ups to print the invoice.');
      return;
    }

    const itemsHtml = order.items.map((item) => {
      const qty = item.qty || item.quantity || 1;
      return `
        <tr>
          <td>
            <div style="font-weight: 600; color: #1a1a1a;">${item.name}</div>
            <div style="font-size: 11px; color: #666; margin-top: 2px;">Size: ${item.size}</div>
          </td>
          <td style="text-align: right; color: #666;">PKR ${item.price.toLocaleString()}</td>
          <td style="text-align: center; color: #666;">${qty}</td>
          <td style="text-align: right; font-weight: 600; color: #1a1a1a;">PKR ${(item.price * qty).toLocaleString()}</td>
        </tr>
      `;
    }).join('');

    const discountRow = order.discount > 0 ? `
      <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 8px;">
        <span style="color: #666;">Discount ${order.couponCode ? `(${order.couponCode})` : ''}</span>
        <span style="color: #22c55e; font-weight: 500;">-PKR ${order.discount.toLocaleString()}</span>
      </div>
    ` : '';

    const shippingVal = order.shippingCost > 0 ? `PKR ${order.shippingCost.toLocaleString()}` : 'Free';

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice - ${order.id}</title>
        <style>
          body {
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            color: #333;
            margin: 0;
            padding: 40px;
            font-size: 13px;
            line-height: 1.5;
            background-color: #fff;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 2px solid #f0f0f0;
            padding-bottom: 25px;
            margin-bottom: 30px;
          }
          .brand-logo {
            font-size: 24px;
            font-weight: 800;
            letter-spacing: 0.15em;
            color: #1a1a1a;
            text-transform: uppercase;
            margin: 0;
          }
          .brand-subtitle {
            font-size: 10px;
            color: #C9A96E;
            letter-spacing: 0.2em;
            text-transform: uppercase;
            margin-top: 4px;
            font-weight: 600;
          }
          .invoice-title {
            font-size: 20px;
            font-weight: 700;
            color: #1a1a1a;
            margin: 0;
            text-align: right;
          }
          .invoice-details {
            text-align: right;
            margin-top: 8px;
            color: #666;
            font-size: 12px;
          }
          .invoice-details span {
            font-weight: 600;
            color: #1a1a1a;
          }
          .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 40px;
            margin-bottom: 40px;
          }
          .section-title {
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: #999;
            margin-bottom: 10px;
            border-bottom: 1px solid #f0f0f0;
            padding-bottom: 5px;
          }
          .address-info p {
            margin: 0 0 4px 0;
            color: #555;
          }
          .address-info .name {
            font-weight: 600;
            color: #1a1a1a;
            font-size: 14px;
            margin-bottom: 6px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          th {
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: #999;
            text-align: left;
            padding: 10px 12px;
            border-bottom: 2px solid #e5e5e5;
            background-color: #fafafa;
          }
          td {
            padding: 12px;
            border-bottom: 1px solid #f0f0f0;
            vertical-align: middle;
          }
          .summary-card {
            display: flex;
            justify-content: flex-end;
          }
          .summary-table {
            width: 300px;
          }
          .total-row {
            border-top: 2px solid #1a1a1a;
            padding-top: 12px;
            margin-top: 12px;
            display: flex;
            justify-content: space-between;
            font-size: 16px;
            font-weight: 700;
            color: #1a1a1a;
          }
          .footer {
            margin-top: 60px;
            border-top: 1px solid #f0f0f0;
            padding-top: 20px;
            text-align: center;
            color: #999;
            font-size: 11px;
          }
          @media print {
            body {
              padding: 0;
            }
            .no-print {
              display: none;
            }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 class="brand-logo">ORVEN WEARS</h1>
            <div class="brand-subtitle">Premium Clothing</div>
          </div>
          <div>
            <h2 class="invoice-title">INVOICE</h2>
            <div class="invoice-details">
              <div>Invoice No: <span>${order.id}</span></div>
              <div>Date: <span>${new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span></div>
              <div>Payment Method: <span style="text-transform: uppercase;">${order.paymentMethod}</span></div>
            </div>
          </div>
        </div>

        <div class="grid">
          <div>
            <div class="section-title">Bill To</div>
            <div class="address-info">
              <p class="name">${order.customer.fullName}</p>
              <p>${order.customer.address}</p>
              <p>${order.customer.city || ''}${order.customer.state ? `, ${order.customer.state}` : ''} ${order.customer.zip || ''}</p>
              <p>Phone: ${order.customer.phone}</p>
              ${order.customer.email ? `<p>Email: ${order.customer.email}</p>` : ''}
            </div>
          </div>
          <div>
            <div class="section-title">Store Details</div>
            <div class="address-info">
              <p class="name">ORVEN WEARS</p>
              <p>Online Store - Pakistan</p>
              <p>Email: support@orvenwears.com</p>
              <p>Website: orvenwears.com</p>
            </div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Item Description</th>
              <th style="text-align: right;">Price</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div class="summary-card">
          <div class="summary-table">
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 8px;">
              <span style="color: #666;">Subtotal</span>
              <span style="color: #1a1a1a; font-weight: 500;">PKR ${order.subtotal.toLocaleString()}</span>
            </div>
            ${discountRow}
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 8px;">
              <span style="color: #666;">Shipping</span>
              <span style="color: #1a1a1a; font-weight: 500;">${shippingVal}</span>
            </div>
            <div class="total-row">
              <span>Total Amount</span>
              <span>PKR ${order.total.toLocaleString()}</span>
            </div>
          </div>
        </div>

        ${order.notes ? `
          <div style="margin-top: 30px; background-color: #fafafa; padding: 15px; border-radius: 4px; border-left: 3px solid #C9A96E;">
            <div style="font-weight: 700; font-size: 11px; text-transform: uppercase; color: #999; margin-bottom: 5px;">Order Notes</div>
            <div style="color: #555; font-size: 12px;">${order.notes}</div>
          </div>
        ` : ''}

        <div class="footer">
          <p>Thank you for shopping with ORVEN WEARS!</p>
          <p>This is a system generated invoice.</p>
        </div>

        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() {
              window.close();
            }, 500);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const formatDate = (d) => {
    const date = new Date(d);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (d) => {
    const date = new Date(d);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-[#1a1a1a]">Orders</h2>
        <p className="text-[13px] text-[#999]">{orders.length} total orders</p>
      </div>

      {/* Tabs & Search */}
      <div className="bg-white rounded-lg border border-[#e5e5e5]">
        <div className="flex items-center gap-0 overflow-x-auto px-4 pt-3 no-scrollbar border-b border-[#e5e5e5]">
          {statusTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-[12px] font-semibold uppercase tracking-wider whitespace-nowrap border-b-2 transition-colors -mb-px ${
                activeTab === tab
                  ? 'border-[#C9A96E] text-[#C9A96E]'
                  : 'border-transparent text-[#999] hover:text-[#666]'
              }`}
            >
              {tab === 'all' ? 'All' : tab}
              {tab !== 'all' && (
                <span className="ml-1.5 text-[10px] bg-[#f5f5f5] px-1.5 py-0.5 rounded">
                  {orders.filter((o) => o.status === tab).length}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="p-4">
          <div className="relative max-w-sm">
            <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999]" />
            <input
              type="text"
              placeholder="Search by Order ID or Customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#f5f5f5] border border-transparent rounded-md pl-9 pr-4 py-2.5 text-sm text-[#1a1a1a] placeholder:text-[#999] outline-none focus:border-[#C9A96E] focus:bg-white transition-all"
            />
          </div>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#fafafa] border-y border-[#e5e5e5]">
                {['Order ID', 'Customer', 'Phone', 'Total', 'Payment', 'Status', 'Date', ''].map(
                  (h) => (
                    <th
                      key={h}
                      className="text-left text-[11px] font-semibold text-[#999] uppercase tracking-wider px-5 py-2.5"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="8" className="px-5 py-12 text-center">
                    <div className="flex justify-center">
                      <div className="w-8 h-8 border-2 border-[#e5e5e5] border-t-[#C9A96E] rounded-full animate-spin" />
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-5 py-12 text-center text-[#999] text-sm">
                    No orders found
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr
                    key={order.id}
                    className="border-t border-[#f0f0f0] hover:bg-[#fafafa] transition-colors cursor-pointer"
                    onClick={() => {
                      setSelectedOrder(order);
                      setNewStatus(order.status);
                    }}
                  >
                    <td className="px-5 py-3 text-[13px] font-mono font-medium text-[#1a1a1a]">
                      {order.id}
                    </td>
                    <td className="px-5 py-3 text-[13px] text-[#666]">{order.customer.fullName}</td>
                    <td className="px-5 py-3 text-[13px] text-[#999] hidden md:table-cell">
                      {order.customer.phone}
                    </td>
                    <td className="px-5 py-3 text-[13px] font-semibold text-[#1a1a1a]">
                      PKR {order.total.toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-[13px] text-[#666] hidden lg:table-cell">
                      {order.paymentMethod}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-sm ${
                          statusColors[order.status]?.bg
                        } ${statusColors[order.status]?.text}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-[13px] text-[#999] hidden sm:table-cell">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-5 py-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedOrder(order);
                          setNewStatus(order.status);
                        }}
                        className="p-1.5 text-[#999] hover:text-[#C9A96E] transition-colors"
                      >
                        <HiOutlineEye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Order Detail Modal ────────────────────────────────── */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-8 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50"
              onClick={() => setSelectedOrder(null)}
            />

            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              className="relative w-full max-w-2xl bg-white rounded-lg shadow-strong z-10 mb-8"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5e5e5]">
                <div>
                  <h2 className="text-lg font-semibold text-[#1a1a1a] font-heading">
                    Order {selectedOrder.id}
                  </h2>
                  <p className="text-[12px] text-[#999]">{formatDate(selectedOrder.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePrintInvoice(selectedOrder)}
                    className="p-2 text-[#666] hover:text-[#1a1a1a] hover:bg-[#f5f5f5] rounded-md transition-colors"
                    title="Print Invoice"
                  >
                    <HiOutlinePrinter className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="p-1 text-[#999] hover:text-[#1a1a1a] transition-colors"
                  >
                    <HiOutlineXMark className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
                {/* Customer Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-[#fafafa] rounded-lg">
                    <h4 className="text-[11px] font-semibold text-[#999] uppercase tracking-wider mb-2">
                      Customer
                    </h4>
                    <p className="text-[13px] font-medium text-[#1a1a1a]">
                      {selectedOrder.customer.fullName}
                    </p>
                    <p className="text-[12px] text-[#666] mt-1">{selectedOrder.customer.email}</p>
                    <p className="text-[12px] text-[#666]">{selectedOrder.customer.phone}</p>
                    <p className="text-[12px] text-[#999] mt-1">{selectedOrder.customer.address}</p>
                  </div>
                  <div className="p-4 bg-[#fafafa] rounded-lg">
                    <h4 className="text-[11px] font-semibold text-[#999] uppercase tracking-wider mb-2">
                      Payment
                    </h4>
                    <p className="text-[13px] font-medium text-[#1a1a1a]">
                      {selectedOrder.paymentMethod}
                    </p>
                    {selectedOrder.transactionId && (
                      <p className="text-[12px] text-[#666] mt-1 font-mono">
                        TXN: {selectedOrder.transactionId}
                      </p>
                    )}
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between text-[12px]">
                        <span className="text-[#999]">Subtotal</span>
                        <span className="text-[#666]">PKR {selectedOrder.subtotal.toLocaleString()}</span>
                      </div>
                      {selectedOrder.discount > 0 && (
                        <div className="flex justify-between text-[12px]">
                          <span className="text-[#999]">
                            Discount{selectedOrder.couponCode ? ` (${selectedOrder.couponCode})` : ''}
                          </span>
                          <span className="text-[#22c55e]">-PKR {selectedOrder.discount.toLocaleString()}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-[12px]">
                        <span className="text-[#999]">Shipping</span>
                        <span className="text-[#666]">
                          {selectedOrder.shippingCost > 0
                             ? `PKR ${selectedOrder.shippingCost.toLocaleString()}`
                             : 'Free'}
                        </span>
                      </div>
                      <div className="flex justify-between text-[13px] font-semibold pt-1 border-t border-[#e5e5e5]">
                        <span className="text-[#1a1a1a]">Total</span>
                        <span className="text-[#1a1a1a]">PKR {selectedOrder.total.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div>
                  <h4 className="text-[11px] font-semibold text-[#999] uppercase tracking-wider mb-3">
                    Order Items
                  </h4>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 p-3 bg-[#fafafa] rounded-lg"
                      >
                        <div className="w-12 h-12 rounded-md bg-[#e5e5e5] overflow-hidden flex-shrink-0">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                            onError={(e) => (e.target.style.display = 'none')}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-medium text-[#1a1a1a] truncate">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[#999]">
                            Size: {item.size} · Qty: {item.qty || item.quantity || 1}
                          </p>
                        </div>
                        <span className="text-[13px] font-semibold text-[#1a1a1a]">
                           PKR {(item.price * (item.qty || item.quantity || 1)).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Status Update */}
                <div className="p-4 bg-[#fafafa] rounded-lg border border-[#e5e5e5]">
                  <h4 className="text-[11px] font-semibold text-[#999] uppercase tracking-wider mb-3">
                    Update Status
                  </h4>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="flex-1 bg-white border border-[#e5e5e5] rounded-md px-3 py-2.5 text-sm outline-none focus:border-[#C9A96E] transition-all cursor-pointer"
                    >
                      {allStatuses.map((s) => (
                        <option key={s} value={s}>
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </option>
                      ))}
                    </select>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleUpdateStatus}
                      disabled={newStatus === selectedOrder.status || isUpdating}
                      className="px-5 py-2.5 bg-[#C9A96E] text-white text-xs font-semibold uppercase tracking-wider rounded-md hover:bg-[#D4B978] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {isUpdating ? 'Updating...' : 'Update'}
                    </motion.button>
                  </div>
                  <input
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Add a note (optional)..."
                    className="w-full mt-3 bg-white border border-[#e5e5e5] rounded-md px-3 py-2 text-sm outline-none focus:border-[#C9A96E] transition-all"
                  />
                </div>

                {/* Timeline */}
                <div>
                  <h4 className="text-[11px] font-semibold text-[#999] uppercase tracking-wider mb-3">
                    Order Timeline
                  </h4>
                  <div className="space-y-0">
                    {selectedOrder.statusHistory.map((entry, i) => (
                      <div key={i} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-3 h-3 rounded-full flex-shrink-0 ${
                              statusColors[entry.status]?.dot || 'bg-[#999]'
                            }`}
                          />
                          {i < selectedOrder.statusHistory.length - 1 && (
                            <div className="w-px h-full min-h-[30px] bg-[#e5e5e5]" />
                          )}
                        </div>
                        <div className="pb-4">
                          <p className="text-[13px] font-medium text-[#1a1a1a] capitalize">
                            {entry.status}
                          </p>
                          <p className="text-[11px] text-[#999]">
                            {formatDate(entry.timestamp)} at {formatTime(entry.timestamp)}
                          </p>
                          {entry.note && (
                            <p className="text-[12px] text-[#666] mt-0.5">{entry.note}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                {selectedOrder.notes && (
                  <div className="p-4 bg-[#fffbeb] rounded-lg border border-[#f59e0b]/20">
                    <div className="flex items-start gap-2">
                      <HiOutlineChatBubbleBottomCenterText className="w-4 h-4 text-[#f59e0b] mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="text-[11px] font-semibold text-[#f59e0b] uppercase tracking-wider mb-1">
                          Customer Notes
                        </h4>
                        <p className="text-[13px] text-[#666]">{selectedOrder.notes}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
