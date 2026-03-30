"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Trash2, Loader2, Package, Plus, X } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { productsApi, productImagesApi } from "@/lib/api";
import { formatPrice, formatDate, parseApiError } from "@/lib/utils";
import type { Product } from "@/types";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Image management state
  const [showAddImage, setShowAddImage] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newImageAlt, setNewImageAlt] = useState("");
  const [imageUploading, setImageUploading] = useState(false);
  const [removingImageId, setRemovingImageId] = useState<number | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await productsApi.getById(id);
        setProduct(data);
      } catch {
        setError("Product not found.");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    setDeleting(true);
    try {
      await productsApi.delete(id);
      router.push("/products");
    } catch {
      setDeleting(false);
    }
  };

  const handleAddImage = async () => {
    if (!newImageUrl.trim()) {
      toast.error("Please enter an image URL.");
      return;
    }
    setImageUploading(true);
    try {
      const added = await productImagesApi.add(id, {
        image_url: newImageUrl.trim(),
        alt_text: newImageAlt.trim(),
      });
      setProduct((prev) =>
        prev ? { ...prev, images: [...(prev.images ?? []), added] } : prev
      );
      setNewImageUrl("");
      setNewImageAlt("");
      setShowAddImage(false);
      toast.success("Image added.");
    } catch (err) {
      const { title } = parseApiError(err);
      toast.error(title);
    } finally {
      setImageUploading(false);
    }
  };

  const handleRemoveImage = async (imageId: number) => {
    if (!confirm("Remove this image?")) return;
    setRemovingImageId(imageId);
    try {
      await productImagesApi.remove(id, imageId);
      setProduct((prev) =>
        prev
          ? { ...prev, images: prev.images?.filter((img) => img.id !== imageId) }
          : prev
      );
      toast.success("Image removed.");
    } catch (err) {
      const { title } = parseApiError(err);
      toast.error(title);
    } finally {
      setRemovingImageId(null);
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Product Detail" description="">
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Loading product...</span>
        </div>
      </AdminLayout>
    );
  }

  if (error || !product) {
    return (
      <AdminLayout title="Product Detail" description="">
        <div className="text-center py-16">
          <p className="text-red-500 mb-4">{error || "Product not found"}</p>
          <Link href="/products">
            <Button variant="outline">Back to Products</Button>
          </Link>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      title={product.name}
      description={`SKU: ${product.sku || "—"}`}
    >
      {/* Header Actions */}
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/products"
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>
        <div className="flex gap-2">
          <Link href={`/products/${id}/edit`}>
            <Button variant="outline">
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </Link>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deleting}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-xl">{product.name}</CardTitle>
                <div className="flex gap-2 flex-shrink-0">
                  <Badge
                    variant={
                      product.status === "active"
                        ? "success"
                        : product.status === "draft"
                        ? "warning"
                        : "secondary"
                    }
                  >
                    {product.status === "active"
                      ? "Active"
                      : product.status === "draft"
                      ? "Draft"
                      : "Archived"}
                  </Badge>
                  {product.is_featured && (
                    <Badge variant="default">Featured</Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500 mb-1">SKU</p>
                  <p className="font-medium">{product.sku || "—"}</p>
                </div>
                <div>
                  <p className="text-gray-500 mb-1">Slug</p>
                  <p className="font-medium text-blue-600 break-all">
                    {product.slug}
                  </p>
                </div>
              </div>

              {product.short_description && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">
                    Short Description
                  </p>
                  <p className="text-sm text-gray-700">
                    {product.short_description}
                  </p>
                </div>
              )}

              {product.description && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Description</p>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {product.description}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Images */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Images</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddImage((v) => !v)}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Image
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Add image form */}
              {showAddImage && (
                <div className="border border-dashed border-blue-300 rounded-lg p-4 bg-blue-50 space-y-3">
                  <p className="text-sm font-medium text-blue-700">Add image by URL</p>
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    value={newImageAlt}
                    onChange={(e) => setNewImageAlt(e.target.value)}
                    placeholder="Alt text (optional)"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={handleAddImage}
                      disabled={imageUploading}
                    >
                      {imageUploading ? (
                        <><Loader2 className="h-3 w-3 mr-1 animate-spin" />Saving...</>
                      ) : "Save"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => { setShowAddImage(false); setNewImageUrl(""); setNewImageAlt(""); }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {/* Image grid */}
              {product.images && product.images.length > 0 ? (
                <div className="grid grid-cols-4 gap-3">
                  {product.images.map((img, index) => (
                    <div
                      key={img.id}
                      className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden group"
                    >
                      <img
                        src={img.image_url}
                        alt={img.alt_text || product.name}
                        className="w-full h-full object-cover"
                      />
                      {index === 0 && (
                        <span className="absolute top-1 left-1 bg-blue-600 text-white text-xs px-1.5 py-0.5 rounded">
                          Main
                        </span>
                      )}
                      <button
                        onClick={() => handleRemoveImage(img.id)}
                        disabled={removingImageId === img.id}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 disabled:opacity-50"
                        title="Remove image"
                      >
                        {removingImageId === img.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <X className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-28 bg-gray-50 rounded-lg text-gray-400">
                  <Package className="h-6 w-6 mr-2" />
                  <span className="text-sm">No images yet — click "Add Image" above</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card>
            <CardHeader>
              <CardTitle>Pricing</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Price</p>
                  <p className="text-lg font-bold text-blue-600">
                    {formatPrice(product.price)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Compare at</p>
                  <p className="font-medium">
                    {product.compare_at_price
                      ? formatPrice(product.compare_at_price)
                      : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Cost per item</p>
                  <p className="font-medium">
                    {product.cost_per_item
                      ? formatPrice(product.cost_per_item)
                      : "—"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Inventory */}
          <Card>
            <CardHeader>
              <CardTitle>Inventory</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Stock</p>
                  <p
                    className={`text-2xl font-bold ${
                      product.stock_quantity === 0
                        ? "text-red-500"
                        : product.stock_quantity < product.low_stock_threshold
                        ? "text-yellow-500"
                        : "text-green-600"
                    }`}
                  >
                    {product.stock_quantity}
                  </p>
                  {product.stock_quantity === 0 && (
                    <Badge variant="destructive" className="mt-1">
                      Out of stock
                    </Badge>
                  )}
                  {product.stock_quantity > 0 &&
                    product.stock_quantity < product.low_stock_threshold && (
                      <Badge variant="warning" className="mt-1">
                        Low stock
                      </Badge>
                    )}
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Low stock alert</p>
                  <p className="font-medium">{product.low_stock_threshold}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">
                    Track inventory
                  </p>
                  <p className="font-medium">
                    {product.track_inventory ? "Enabled" : "Disabled"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Sidebar */}
        <div className="space-y-6">
          {/* Category */}
          <Card>
            <CardHeader>
              <CardTitle>Category</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-medium">
                {product.category?.name || "Uncategorized"}
              </p>
            </CardContent>
          </Card>

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Tags</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag) => (
                    <Badge key={tag.id} variant="outline">
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Product Details */}
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Product ID</span>
                <span className="font-medium">#{product.id}</span>
              </div>
              {product.weight && product.weight > 0 ? (
                <div className="flex justify-between">
                  <span className="text-gray-500">Weight</span>
                  <span className="font-medium">{product.weight} kg</span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span className="text-gray-500">Created</span>
                <span className="font-medium">
                  {product.created_at ? formatDate(product.created_at) : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Updated</span>
                <span className="font-medium">
                  {product.updated_at ? formatDate(product.updated_at) : "—"}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* SEO */}
          {(product.meta_title || product.meta_description) && (
            <Card>
              <CardHeader>
                <CardTitle>SEO</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {product.meta_title && (
                  <div>
                    <p className="text-gray-500 mb-1">Meta Title</p>
                    <p className="font-medium">{product.meta_title}</p>
                  </div>
                )}
                {product.meta_description && (
                  <div>
                    <p className="text-gray-500 mb-1">Meta Description</p>
                    <p className="text-gray-700">{product.meta_description}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
