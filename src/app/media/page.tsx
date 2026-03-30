"use client";

import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Upload,
  Grid,
  List,
  Trash2,
  Download,
  Copy,
  Image as ImageIcon,
  FileImage,
  MoreVertical,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";

const mockImages = [
  {
    id: 1,
    name: "iphone-15-pro-max-1.jpg",
    url: "/uploads/iphone-15-pro-max-1.jpg",
    size: 245000,
    type: "image/jpeg",
    dimensions: "1200x1200",
    uploadedAt: "2024-01-15T10:30:00",
    usedIn: ["iPhone 15 Pro Max"],
  },
  {
    id: 2,
    name: "iphone-15-pro-max-2.jpg",
    url: "/uploads/iphone-15-pro-max-2.jpg",
    size: 312000,
    type: "image/jpeg",
    dimensions: "1200x1200",
    uploadedAt: "2024-01-15T10:31:00",
    usedIn: ["iPhone 15 Pro Max"],
  },
  {
    id: 3,
    name: "macbook-air-m3-1.jpg",
    url: "/uploads/macbook-air-m3-1.jpg",
    size: 489000,
    type: "image/jpeg",
    dimensions: "1600x900",
    uploadedAt: "2024-01-14T16:45:00",
    usedIn: ["MacBook Air M3"],
  },
  {
    id: 4,
    name: "airpods-pro-2.png",
    url: "/uploads/airpods-pro-2.png",
    size: 156000,
    type: "image/png",
    dimensions: "800x800",
    uploadedAt: "2024-01-14T14:20:00",
    usedIn: ["AirPods Pro 2"],
  },
  {
    id: 5,
    name: "banner-sale.jpg",
    url: "/uploads/banner-sale.jpg",
    size: 678000,
    type: "image/jpeg",
    dimensions: "1920x600",
    uploadedAt: "2024-01-13T11:00:00",
    usedIn: [],
  },
  {
    id: 6,
    name: "category-phones.jpg",
    url: "/uploads/category-phones.jpg",
    size: 234000,
    type: "image/jpeg",
    dimensions: "600x400",
    uploadedAt: "2024-01-12T09:15:00",
    usedIn: ["Phones Category"],
  },
];

export default function MediaPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedImages, setSelectedImages] = useState<number[]>([]);

  const filteredImages = mockImages.filter((image) =>
    image.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const toggleSelectImage = (id: number) => {
    setSelectedImages((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleUpload = () => {
    toast.success("Upload functionality will be implemented with backend");
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success("URL copied to clipboard");
  };

  const handleDelete = (ids: number[]) => {
    if (confirm(`Delete ${ids.length} image(s)?`)) {
      toast.success(`${ids.length} image(s) deleted`);
      setSelectedImages([]);
    }
  };

  return (
    <AdminLayout title="Media Library" description="Manage your uploaded images and files">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
              <FileImage className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockImages.length}</p>
              <p className="text-sm text-gray-500">Total Images</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100 text-green-600">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {mockImages.filter((i) => i.usedIn.length > 0).length}
              </p>
              <p className="text-sm text-gray-500">In Use</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-yellow-100 text-yellow-600">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {mockImages.filter((i) => i.usedIn.length === 0).length}
              </p>
              <p className="text-sm text-gray-500">Unused</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {formatFileSize(mockImages.reduce((sum, i) => sum + i.size, 0))}
              </p>
              <p className="text-sm text-gray-500">Total Size</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search images..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <div className="flex border rounded-md">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 ${
                viewMode === "grid" ? "bg-gray-100" : "hover:bg-gray-50"
              }`}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 ${
                viewMode === "list" ? "bg-gray-100" : "hover:bg-gray-50"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
          <Button onClick={handleUpload}>
            <Upload className="h-4 w-4 mr-2" />
            Upload
          </Button>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedImages.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 flex items-center justify-between">
          <span className="text-sm text-blue-700">
            {selectedImages.length} image(s) selected
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedImages([])}
            >
              Clear Selection
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleDelete(selectedImages)}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Delete
            </Button>
          </div>
        </div>
      )}

      {/* Image Grid */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filteredImages.map((image) => (
            <div
              key={image.id}
              className={`relative group bg-gray-100 rounded-lg overflow-hidden aspect-square cursor-pointer ${
                selectedImages.includes(image.id)
                  ? "ring-2 ring-blue-500"
                  : ""
              }`}
              onClick={() => toggleSelectImage(image.id)}
            >
              {/* Placeholder for actual image */}
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
                <ImageIcon className="h-8 w-8 text-gray-400" />
              </div>

              {/* Selection indicator */}
              {selectedImages.includes(image.id) && (
                <div className="absolute top-2 left-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                  <Check className="h-4 w-4 text-white" />
                </div>
              )}

              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCopyUrl(image.url);
                  }}
                  className="p-2 bg-white rounded-full hover:bg-gray-100"
                >
                  <Copy className="h-4 w-4" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete([image.id]);
                  }}
                  className="p-2 bg-white rounded-full hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </button>
              </div>

              {/* Info */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                <p className="text-white text-xs truncate">{image.name}</p>
                <p className="text-white/70 text-xs">
                  {formatFileSize(image.size)}
                </p>
              </div>
            </div>
          ))}

          {/* Upload Zone */}
          <label className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors">
            <Upload className="h-8 w-8 text-gray-400" />
            <span className="text-sm text-gray-500 mt-2">Upload</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleUpload}
            />
          </label>
        </div>
      ) : (
        /* List View */
        <Card>
          <CardContent className="p-0">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left py-3 px-4 w-8">
                    <input
                      type="checkbox"
                      checked={
                        selectedImages.length === filteredImages.length &&
                        filteredImages.length > 0
                      }
                      onChange={() => {
                        if (selectedImages.length === filteredImages.length) {
                          setSelectedImages([]);
                        } else {
                          setSelectedImages(filteredImages.map((i) => i.id));
                        }
                      }}
                      className="rounded border-gray-300"
                    />
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Image
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Dimensions
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Size
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Used In
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Uploaded
                  </th>
                  <th className="text-center py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredImages.map((image) => (
                  <tr
                    key={image.id}
                    className="border-b hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <input
                        type="checkbox"
                        checked={selectedImages.includes(image.id)}
                        onChange={() => toggleSelectImage(image.id)}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                          <ImageIcon className="h-5 w-5 text-gray-400" />
                        </div>
                        <span className="text-sm font-medium">{image.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {image.dimensions}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {formatFileSize(image.size)}
                    </td>
                    <td className="py-3 px-4">
                      {image.usedIn.length > 0 ? (
                        <span className="text-sm text-blue-600">
                          {image.usedIn.join(", ")}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400">Unused</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {formatDate(image.uploadedAt)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleCopyUrl(image.url)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                          onClick={() => handleDelete([image.id])}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </AdminLayout>
  );
}
