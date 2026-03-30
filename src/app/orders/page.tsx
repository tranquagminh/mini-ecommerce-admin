"use client";

import { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import {
  Search,
  Eye,
  Download,
  Package,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
} from "lucide-react";
import { formatPrice, formatDate } from "@/lib/utils";
import Link from "next/link";
import { orderApi } from "@/lib/api";
import type { Order, OrderStatus } from "@/types";
import { toast } from "sonner";

const statusConfig: Record<
  string,
  { label: string; variant: "default" | "secondary" | "success" | "warning" | "destructive"; icon: React.ElementType }
> = {
  pending: { label: "Pending", variant: "warning", icon: Clock },
  confirmed: { label: "Confirmed", variant: "default", icon: CheckCircle },
  processing: { label: "Processing", variant: "default", icon: Package },
  shipped: { label: "Shipped", variant: "secondary", icon: Truck },
  delivered: { label: "Delivered", variant: "success", icon: CheckCircle },
  cancelled: { label: "Cancelled", variant: "destructive", icon: XCircle },
  refunded: { label: "Refunded", variant: "secondary", icon: XCircle },
};

const paymentStatusConfig: Record<
  string,
  { label: string; variant: "default" | "secondary" | "success" | "warning" | "destructive" }
> = {
  pending: { label: "Pending", variant: "warning" },
  paid: { label: "Paid", variant: "success" },
  failed: { label: "Failed", variant: "destructive" },
  refunded: { label: "Refunded", variant: "secondary" },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "">("");
  const [selectedOrders, setSelectedOrders] = useState<number[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [bulkUpdating, setBulkUpdating] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const response = await orderApi.list({
        status: statusFilter || undefined,
        search: searchQuery || undefined,
        page,
        limit: 20,
      });
      setOrders(response.data || []);
      setTotalOrders(response.total || 0);
      setTotalPages(response.total_pages || 1);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery, page]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Filter locally for search (API also supports search)
  const filteredOrders = orders.filter((order) => {
    if (!searchQuery) return true;
    const matchesSearch =
      order.order_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.user_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.user_email || "").toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const toggleSelectOrder = (id: number) => {
    setSelectedOrders((prev) =>
      prev.includes(id) ? prev.filter((o) => o !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedOrders.length === filteredOrders.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(filteredOrders.map((o) => o.id));
    }
  };

  const handleBulkStatusUpdate = async (newStatus: OrderStatus) => {
    if (!confirm(`Update ${selectedOrders.length} order(s) to "${statusConfig[newStatus]?.label}"?`)) return;
    setBulkUpdating(true);
    let success = 0;
    let failed = 0;
    for (const orderId of selectedOrders) {
      try {
        await orderApi.updateStatus(orderId, newStatus);
        success++;
      } catch {
        failed++;
      }
    }
    setBulkUpdating(false);
    if (success > 0) toast.success(`${success} order(s) updated to ${statusConfig[newStatus]?.label}`);
    if (failed > 0) toast.error(`${failed} order(s) failed to update`);
    setSelectedOrders([]);
    fetchOrders();
  };

  return (
    <AdminLayout title="Orders" description="Manage customer orders">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {Object.entries(statusConfig).map(([key, config]) => {
          const count = orders.filter((o) => o.status === key).length;
          return (
            <Card
              key={key}
              className={`cursor-pointer hover:shadow-md transition-shadow ${
                statusFilter === key ? "ring-2 ring-blue-500" : ""
              }`}
              onClick={() => setStatusFilter(statusFilter === key ? "" : key as OrderStatus)}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <div
                  className={`p-2 rounded-lg ${
                    config.variant === "warning"
                      ? "bg-yellow-100 text-yellow-600"
                      : config.variant === "success"
                      ? "bg-green-100 text-green-600"
                      : config.variant === "destructive"
                      ? "bg-red-100 text-red-600"
                      : "bg-blue-100 text-blue-600"
                  }`}
                >
                  <config.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{count}</p>
                  <p className="text-sm text-gray-500">{config.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search orders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as OrderStatus | "")}
            className="w-40"
          >
            <option value="">All Status</option>
            {Object.entries(statusConfig).map(([key, config]) => (
              <option key={key} value={key}>
                {config.label}
              </option>
            ))}
          </Select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedOrders.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 flex items-center justify-between">
          <span className="text-sm text-blue-700">
            {selectedOrders.length} order(s) selected
          </span>
          <div className="flex gap-2 items-center">
            <select
              className="h-8 rounded-md border border-gray-200 bg-white px-2 text-sm"
              defaultValue=""
              disabled={bulkUpdating}
              onChange={(e) => {
                if (e.target.value) {
                  handleBulkStatusUpdate(e.target.value as OrderStatus);
                  e.target.value = "";
                }
              }}
            >
              <option value="" disabled>Update Status →</option>
              {Object.entries(statusConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
            {bulkUpdating && <Loader2 className="h-4 w-4 animate-spin" />}
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      )}

      {/* Orders Table */}
      {!loading && (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="text-left py-3 px-4">
                      <input
                        type="checkbox"
                        checked={
                          selectedOrders.length === filteredOrders.length &&
                          filteredOrders.length > 0
                        }
                        onChange={toggleSelectAll}
                        className="rounded border-gray-300"
                      />
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                      Order
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                      Customer
                    </th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                      Items
                    </th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                      Total
                    </th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                      Payment
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                      Date
                    </th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-gray-500">
                        No orders found
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const status = statusConfig[order.status] || statusConfig.pending;
                      const payment = paymentStatusConfig[order.payment_status] || paymentStatusConfig.pending;
                      return (
                        <tr
                          key={order.id}
                          className="border-b hover:bg-gray-50 transition-colors"
                        >
                          <td className="py-3 px-4">
                            <input
                              type="checkbox"
                              checked={selectedOrders.includes(order.id)}
                              onChange={() => toggleSelectOrder(order.id)}
                              className="rounded border-gray-300"
                            />
                          </td>
                          <td className="py-3 px-4">
                            <Link
                              href={`/orders/${order.id}`}
                              className="font-medium text-sm text-blue-600 hover:text-blue-700"
                            >
                              {order.order_number}
                            </Link>
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium text-sm">
                                {order.shipping_full_name || "N/A"}
                              </p>
                              <p className="text-xs text-gray-500">
                                {order.shipping_phone || "N/A"}
                              </p>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center text-sm">
                            {order.items?.length || 0}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className="font-medium text-sm">
                              {formatPrice(order.total)}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <Badge variant={status.variant}>
                              <status.icon className="h-3 w-3 mr-1" />
                              {status.label}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <Badge variant={payment.variant}>{payment.label}</Badge>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-sm text-gray-600">
                              {order.created_at && formatDate(order.created_at)}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-center">
                              <Link href={`/orders/${order.id}`}>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-4 py-3 border-t">
              <div className="text-sm text-gray-500">
                Showing {filteredOrders.length} of {totalOrders} orders
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </AdminLayout>
  );
}
