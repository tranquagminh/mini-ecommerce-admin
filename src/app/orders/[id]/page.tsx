"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Loader2,
  Package,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  User,
  CreditCard,
  FileText,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { orderApi } from "@/lib/api";
import { formatPrice, formatDate } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types";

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

const STATUS_FLOW: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
];

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await orderApi.getById(id);
        setOrder(data);
      } catch {
        setError("Order not found.");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchOrder();
  }, [id]);

  const handleStatusUpdate = async (newStatus: OrderStatus) => {
    if (!order) return;
    if (!confirm(`Update order status to "${statusConfig[newStatus]?.label || newStatus}"?`)) return;

    setUpdatingStatus(true);
    try {
      await orderApi.updateStatus(order.id, newStatus);
      setOrder({ ...order, status: newStatus });
      toast.success(`Order status updated to ${statusConfig[newStatus]?.label || newStatus}`);
    } catch {
      toast.error("Failed to update order status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Order Details" description="">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        </div>
      </AdminLayout>
    );
  }

  if (error || !order) {
    return (
      <AdminLayout title="Order Details" description="">
        <div className="text-center py-20">
          <Package className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500 mb-4">{error || "Order not found"}</p>
          <Link href="/orders">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to Orders
            </Button>
          </Link>
        </div>
      </AdminLayout>
    );
  }

  const orderStatus = statusConfig[order.status] || statusConfig.pending;
  const paymentStatus = paymentStatusConfig[order.payment_status] || paymentStatusConfig.pending;
  const StatusIcon = orderStatus.icon;

  // Determine which next statuses are available
  const currentIdx = STATUS_FLOW.indexOf(order.status);
  const nextStatuses: OrderStatus[] = [];
  if (currentIdx >= 0 && currentIdx < STATUS_FLOW.length - 1) {
    nextStatuses.push(STATUS_FLOW[currentIdx + 1]);
  }
  if (order.status !== "cancelled" && order.status !== "delivered" && order.status !== "refunded") {
    nextStatuses.push("cancelled");
  }

  return (
    <AdminLayout
      title={`Order ${order.order_number}`}
      description={`Created ${order.created_at ? formatDate(order.created_at) : "—"}`}
    >
      {/* Back & Actions */}
      <div className="flex items-center justify-between mb-6">
        <Link href="/orders">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Orders
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          {nextStatuses.map((ns) => {
            const cfg = statusConfig[ns] || { label: ns, variant: "default" as const };
            return (
              <Button
                key={ns}
                size="sm"
                variant={ns === "cancelled" ? "destructive" : "default"}
                disabled={updatingStatus}
                onClick={() => handleStatusUpdate(ns)}
              >
                {updatingStatus ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : null}
                Mark as {cfg.label}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Status & Payment */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gray-100">
              <StatusIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Order Status</p>
              <Badge variant={orderStatus.variant}>{orderStatus.label}</Badge>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gray-100">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Payment</p>
              <Badge variant={paymentStatus.variant}>{paymentStatus.label}</Badge>
              <span className="ml-2 text-xs text-gray-500 capitalize">
                {order.payment_method}
              </span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gray-100">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total</p>
              <p className="text-xl font-bold">{formatPrice(order.total)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Items</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                      Product
                    </th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                      Qty
                    </th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                      Price
                    </th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {order.items && order.items.length > 0 ? (
                    order.items.map((item) => (
                      <tr key={item.id} className="border-b last:border-0">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            {item.product_image && (
                              <img
                                src={item.product_image}
                                alt={item.product_name}
                                className="w-10 h-10 rounded object-cover"
                              />
                            )}
                            <div>
                              <p className="font-medium text-sm">{item.product_name}</p>
                              {item.sku && (
                                <p className="text-xs text-gray-500">SKU: {item.sku}</p>
                              )}
                              {item.variant_options && (
                                <p className="text-xs text-gray-500">{item.variant_options}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center text-sm">
                          {item.quantity}
                        </td>
                        <td className="py-3 px-4 text-right text-sm">
                          {formatPrice(item.unit_price)}
                        </td>
                        <td className="py-3 px-4 text-right text-sm font-medium">
                          {formatPrice(item.total_price)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-gray-500">
                        No items found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Price Summary */}
              <div className="border-t px-4 py-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Shipping</span>
                  <span>{formatPrice(order.shipping_fee)}</span>
                </div>
                {order.discount_amount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">
                      Discount{order.coupon_code ? ` (${order.coupon_code})` : ""}
                    </span>
                    <span className="text-red-600">-{formatPrice(order.discount_amount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base border-t pt-2">
                  <span>Total</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-4 w-4" /> Customer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <span className="text-gray-500">Name:</span>{" "}
                {order.user_name || order.shipping_full_name || `User #${order.user_id}`}
              </p>
              {order.user_email && (
                <p>
                  <span className="text-gray-500">Email:</span> {order.user_email}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Shipping Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MapPin className="h-4 w-4" /> Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-medium">{order.shipping_full_name}</p>
              <p>{order.shipping_phone}</p>
              <p>
                {order.shipping_address}
                {order.shipping_ward ? `, ${order.shipping_ward}` : ""}
              </p>
              <p>
                {order.shipping_district}
                {order.shipping_province ? `, ${order.shipping_province}` : ""}
              </p>
            </CardContent>
          </Card>

          {/* Notes */}
          {order.note && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Note</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">{order.note}</p>
              </CardContent>
            </Card>
          )}

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {order.created_at && (
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-gray-400 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Created</p>
                    <p className="text-gray-500">{formatDate(order.created_at)}</p>
                  </div>
                </div>
              )}
              {order.paid_at && (
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-green-500 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Paid</p>
                    <p className="text-gray-500">{formatDate(order.paid_at)}</p>
                  </div>
                </div>
              )}
              {order.shipped_at && (
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-blue-500 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Shipped</p>
                    <p className="text-gray-500">{formatDate(order.shipped_at)}</p>
                  </div>
                </div>
              )}
              {order.delivered_at && (
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Delivered</p>
                    <p className="text-gray-500">{formatDate(order.delivered_at)}</p>
                  </div>
                </div>
              )}
              {order.cancelled_at && (
                <div className="flex items-center gap-2">
                  <XCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Cancelled</p>
                    <p className="text-gray-500">{formatDate(order.cancelled_at)}</p>
                    {order.cancelled_reason && (
                      <p className="text-gray-400 text-xs">{order.cancelled_reason}</p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
