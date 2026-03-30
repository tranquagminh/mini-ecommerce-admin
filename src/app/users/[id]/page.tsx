"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Loader2,
  Users,
  Mail,
  Phone,
  Calendar,
  Clock,
  Package,
  Eye,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { usersApi, orderApi } from "@/lib/api";
import { formatPrice, formatDate } from "@/lib/utils";
import type { User, Order } from "@/types";

const statusConfig: Record<
  string,
  { label: string; variant: "default" | "secondary" | "success" | "warning" | "destructive" }
> = {
  pending: { label: "Pending", variant: "warning" },
  confirmed: { label: "Confirmed", variant: "default" },
  processing: { label: "Processing", variant: "default" },
  shipped: { label: "Shipped", variant: "secondary" },
  delivered: { label: "Delivered", variant: "success" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  refunded: { label: "Refunded", variant: "secondary" },
};

export default function UserDetailPage() {
  const params = useParams();
  const id = Number(params.id);

  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await usersApi.getById(id);
        setUser(data);
      } catch {
        setError("User not found.");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchUser();
  }, [id]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setOrdersLoading(true);
        const data = await orderApi.getUserOrders(id);
        setOrders(data.data || []);
      } catch {
        // Order history may not be available — silently ignore
      } finally {
        setOrdersLoading(false);
      }
    };
    if (id) fetchOrders();
  }, [id]);

  const getDisplayName = (u: User) => {
    if (u.first_name || u.last_name) return `${u.first_name || ""} ${u.last_name || ""}`.trim();
    return u.username;
  };

  const getInitial = (u: User) => {
    if (u.first_name) return u.first_name[0].toUpperCase();
    return u.username[0]?.toUpperCase() || "?";
  };

  if (loading) {
    return (
      <AdminLayout title="User Details" description="">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        </div>
      </AdminLayout>
    );
  }

  if (error || !user) {
    return (
      <AdminLayout title="User Details" description="">
        <div className="text-center py-20">
          <Users className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500 mb-4">{error || "User not found"}</p>
          <Link href="/users">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to Users
            </Button>
          </Link>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      title={getDisplayName(user)}
      description={`@${user.username}`}
    >
      {/* Back */}
      <div className="mb-6">
        <Link href="/users">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Users
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="lg:col-span-1">
          <CardContent className="p-6 flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold mb-4">
              {getInitial(user)}
            </div>
            <h2 className="text-xl font-bold">{getDisplayName(user)}</h2>
            <p className="text-gray-500 text-sm mb-3">@{user.username}</p>
            <div className="flex gap-2 mb-4">
              <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                {user.role === "admin" ? "Admin" : "Customer"}
              </Badge>
              <Badge variant={user.is_active ? "success" : "destructive"}>
                {user.is_active ? "Active" : "Inactive"}
              </Badge>
            </div>
            <div className="w-full space-y-3 text-sm text-left">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-gray-400 flex-shrink-0" />
                <span className="truncate">{user.email}</span>
              </div>
              {user.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-gray-400 flex-shrink-0" />
                  <span>{user.phone}</span>
                </div>
              )}
              {user.gender && (
                <div className="flex items-center gap-3">
                  <Users className="h-4 w-4 text-gray-400 flex-shrink-0" />
                  <span className="capitalize">{user.gender}</span>
                </div>
              )}
              {user.birthday && (
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-gray-400 flex-shrink-0" />
                  <span>{user.birthday}</span>
                </div>
              )}
              {user.created_at && (
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-gray-400 flex-shrink-0" />
                  <div>
                    <span className="text-gray-500">Joined </span>
                    {formatDate(user.created_at)}
                  </div>
                </div>
              )}
              {user.last_login && (
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-gray-400 flex-shrink-0" />
                  <div>
                    <span className="text-gray-500">Last login </span>
                    {formatDate(user.last_login)}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Order History */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Package className="h-5 w-5" /> Order History
              {orders.length > 0 && (
                <Badge variant="secondary">{orders.length}</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {ordersLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Package className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                <p>No orders found for this user</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                        Order
                      </th>
                      <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                        Total
                      </th>
                      <th className="text-center py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                        Status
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
                    {orders.map((order) => {
                      const sc = statusConfig[order.status] || statusConfig.pending;
                      return (
                        <tr key={order.id} className="border-b last:border-0 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <p className="font-medium text-sm">{order.order_number}</p>
                            <p className="text-xs text-gray-500">
                              {order.items?.length || 0} item(s)
                            </p>
                          </td>
                          <td className="py-3 px-4 text-right text-sm font-medium">
                            {formatPrice(order.total)}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <Badge variant={sc.variant}>{sc.label}</Badge>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">
                            {order.created_at ? formatDate(order.created_at) : "—"}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <Link href={`/orders/${order.id}`}>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
