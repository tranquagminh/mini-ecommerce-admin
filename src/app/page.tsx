"use client";

import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Package,
  ShoppingCart,
  Users,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Clock,
  Loader2,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { orderApi, productsApi, usersApi } from "@/lib/api";
import type { Order, Product } from "@/types";

const getStatusBadge = (status: string) => {
  const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "success" | "warning" | "destructive" }> = {
    pending: { label: "Pending", variant: "warning" },
    confirmed: { label: "Confirmed", variant: "default" },
    processing: { label: "Processing", variant: "default" },
    shipped: { label: "Shipped", variant: "secondary" },
    delivered: { label: "Delivered", variant: "success" },
    cancelled: { label: "Cancelled", variant: "destructive" },
  };
  const config = statusConfig[status] || { label: status, variant: "secondary" };
  return <Badge variant={config.variant}>{config.label}</Badge>;
};

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [ordersRes, productsRes, usersRes] = await Promise.all([
          orderApi.list({ page: 1, limit: 5 }),
          productsApi.list({ page: 1, page_size: 100 }),
          usersApi.list({ page: 1, limit: 10 }),
        ]);

        // Recent orders
        const orders = ordersRes.data || ordersRes.orders || [];
        setRecentOrders(orders.slice(0, 5));
        setTotalOrders(ordersRes.total || orders.length);

        // Calculate revenue from orders
        const revenue = orders.reduce((sum: number, o: Order) => sum + (o.total || 0), 0);
        setTotalRevenue(revenue);

        // Products
        const products = productsRes.products || [];
        setTotalProducts(productsRes.total || products.length);

        // Low stock
        const lowStock = products.filter((p: Product) => p.stock_quantity <= (p.low_stock_threshold || 10) && p.stock_quantity > 0);
        setLowStockProducts(lowStock.slice(0, 5));

        // Users
        setTotalUsers(usersRes.total || 0);
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, []);

  // Try to load stats from the dedicated endpoint
  useEffect(() => {
    orderApi.getStats().then((stats) => {
      if (stats.total_orders) setTotalOrders(stats.total_orders);
      if (stats.total_revenue) setTotalRevenue(stats.total_revenue);
    }).catch(() => {/* stats endpoint may not be available */});
  }, []);

  if (loading) {
    return (
      <AdminLayout title="Dashboard" description="Overview of your store performance">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      </AdminLayout>
    );
  }

  const stats = [
    { title: "Total Revenue", value: totalRevenue, icon: DollarSign, format: "currency" as const },
    { title: "Total Orders", value: totalOrders, icon: ShoppingCart, format: "number" as const },
    { title: "Total Products", value: totalProducts, icon: Package, format: "number" as const },
    { title: "Total Users", value: totalUsers, icon: Users, format: "number" as const },
  ];

  return (
    <AdminLayout title="Dashboard" description="Overview of your store performance">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stat.format === "currency"
                  ? formatPrice(stat.value)
                  : stat.value.toLocaleString()}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <p className="text-sm text-gray-500">No orders yet.</p>
            ) : (
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                  >
                    <div>
                      <p className="font-medium text-sm">{order.order_number}</p>
                      <p className="text-xs text-gray-500">{order.shipping_full_name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-sm">
                        {formatPrice(order.total)}
                      </p>
                      <div className="mt-1">{getStatusBadge(order.status)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Low Stock Alert */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              Low Stock Alert
            </CardTitle>
          </CardHeader>
          <CardContent>
            {lowStockProducts.length === 0 ? (
              <p className="text-sm text-gray-500">All products are well-stocked.</p>
            ) : (
              <div className="space-y-4">
                {lowStockProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                  >
                    <div>
                      <p className="font-medium text-sm">{product.name}</p>
                      <p className="text-xs text-gray-500">
                        Threshold: {product.low_stock_threshold || 10}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant={product.stock_quantity <= 3 ? "destructive" : "warning"}>
                        {product.stock_quantity} left
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Products by Sales */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              Top Selling Products
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TopProductsTable />
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

function TopProductsTable() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    productsApi.list({ sort: "best_selling", page: 1, page_size: 5 }).then((res) => {
      setProducts(res.products || []);
    }).catch(() => {
      // Fallback: just get any products
      productsApi.list({ page: 1, page_size: 5 }).then((res) => {
        setProducts(res.products || []);
      }).catch(() => {});
    });
  }, []);

  if (products.length === 0) {
    return <p className="text-sm text-gray-500">No products yet.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-100">
            <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">Product</th>
            <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase">Sold</th>
            <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase">Price</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product, index) => (
            <tr key={product.id} className="border-b border-gray-50 last:border-0">
              <td className="py-3 px-4">
                <div className="flex items-center gap-3">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-xs font-medium text-gray-600">
                    {index + 1}
                  </span>
                  <span className="font-medium text-sm">{product.name}</span>
                </div>
              </td>
              <td className="py-3 px-4 text-right text-sm">
                {(product.sold_count || 0).toLocaleString()}
              </td>
              <td className="py-3 px-4 text-right text-sm font-medium text-green-600">
                {formatPrice(product.price)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
