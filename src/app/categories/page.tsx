"use client";

import { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  ChevronRight,
  FolderTree,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { categoryApi } from "@/lib/api";
import { parseApiError } from "@/lib/utils";
import type { Category } from "@/types";

interface CategoryFormData {
  name: string;
  slug: string;
  description: string;
  parentId: string;
  isActive: boolean;
}

// Build tree from flat list
function buildTree(categories: Category[]): Category[] {
  const map = new Map<number, Category>();
  const roots: Category[] = [];

  categories.forEach((cat) => {
    map.set(cat.id, { ...cat, children: [] });
  });

  map.forEach((cat) => {
    if (cat.parent_id && map.has(cat.parent_id)) {
      map.get(cat.parent_id)!.children!.push(cat);
    } else {
      roots.push(cat);
    }
  });

  return roots;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [flatCategories, setFlatCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<number[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CategoryFormData>({
    name: "",
    slug: "",
    description: "",
    parentId: "",
    isActive: true,
  });

  const fetchCategories = useCallback(async () => {
    try {
      const data = await categoryApi.list();
      setFlatCategories(data);
      setCategories(buildTree(data));
    } catch (error) {
      const { title } = parseApiError(error);
      toast.error(title);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const toggleExpand = (id: number) => {
    setExpandedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleAddCategory = () => {
    setEditingId(null);
    setFormData({ name: "", slug: "", description: "", parentId: "", isActive: true });
    setShowModal(true);
  };

  const handleEditCategory = (category: Category) => {
    setEditingId(category.id);
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || "",
      parentId: category.parent_id ? String(category.parent_id) : "",
      isActive: category.is_active,
    });
    setShowModal(true);
  };

  const handleDeleteCategory = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    setDeletingId(id);
    try {
      await categoryApi.delete(id);
      toast.success(`Category "${name}" deleted`);
      await fetchCategories();
    } catch (error) {
      const { title } = parseApiError(error);
      toast.error(title);
    } finally {
      setDeletingId(null);
    }
  };

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload: Partial<Category> = {
        name: formData.name,
        slug: formData.slug || undefined,
        description: formData.description || undefined,
        parent_id: formData.parentId ? Number(formData.parentId) : undefined,
        is_active: formData.isActive,
      };

      if (editingId) {
        await categoryApi.update(editingId, payload);
        toast.success("Category updated successfully");
      } else {
        await categoryApi.create(payload);
        toast.success("Category created successfully");
      }

      setShowModal(false);
      await fetchCategories();
    } catch (error) {
      const { title, description } = parseApiError(error);
      toast.error(title, description ? { description } : undefined);
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (name === "name") {
      const slug = value
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      setFormData((prev) => ({ ...prev, name: value, slug }));
    }
  };

  // Filter categories by search
  const filterTree = (cats: Category[], query: string): Category[] => {
    if (!query) return cats;
    const q = query.toLowerCase();
    return cats.reduce<Category[]>((acc, cat) => {
      const matchedChildren = filterTree(cat.children || [], query);
      if (cat.name.toLowerCase().includes(q) || matchedChildren.length > 0) {
        acc.push({ ...cat, children: matchedChildren });
      }
      return acc;
    }, []);
  };

  const displayedCategories = filterTree(categories, searchQuery);

  // Only allow selecting root categories as parents (prevent deep nesting)
  const parentOptions = flatCategories.filter((c) => !c.parent_id);

  return (
    <AdminLayout title="Categories" description="Manage product categories">
      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button onClick={handleAddCategory}>
          <Plus className="h-4 w-4 mr-2" />
          Add Category
        </Button>
      </div>

      {/* Categories Tree */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-gray-400">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              Loading categories...
            </div>
          ) : displayedCategories.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              {searchQuery ? "No categories match your search." : "No categories yet. Add your first category."}
            </div>
          ) : (
            <div className="divide-y">
              {displayedCategories.map((category) => (
                <div key={category.id}>
                  {/* Parent Category */}
                  <div className="flex items-center justify-between p-4 hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      {category.children && category.children.length > 0 ? (
                        <button
                          onClick={() => toggleExpand(category.id)}
                          className="p-1 hover:bg-gray-100 rounded"
                        >
                          <ChevronRight
                            className={`h-4 w-4 text-gray-400 transition-transform ${
                              expandedCategories.includes(category.id)
                                ? "rotate-90"
                                : ""
                            }`}
                          />
                        </button>
                      ) : (
                        <div className="w-6" />
                      )}
                      <FolderTree className="h-5 w-5 text-blue-500" />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{category.name}</p>
                          {!category.is_active && (
                            <Badge variant="outline" className="text-xs text-gray-400">
                              Inactive
                            </Badge>
                          )}
                        </div>
                        {category.description && (
                          <p className="text-sm text-gray-500">{category.description}</p>
                        )}
                        <p className="text-xs text-gray-400 font-mono">{category.slug}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {category.product_count !== undefined && (
                        <Badge variant="secondary">
                          {category.product_count} products
                        </Badge>
                      )}
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEditCategory(category)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                          onClick={() => handleDeleteCategory(category.id, category.name)}
                          disabled={deletingId === category.id}
                        >
                          {deletingId === category.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Child Categories */}
                  {expandedCategories.includes(category.id) &&
                    category.children &&
                    category.children.map((child) => (
                      <div
                        key={child.id}
                        className="flex items-center justify-between p-4 pl-14 bg-gray-50 hover:bg-gray-100"
                      >
                        <div className="flex items-center gap-3">
                          <FolderTree className="h-4 w-4 text-gray-400" />
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-sm">{child.name}</p>
                              {!child.is_active && (
                                <Badge variant="outline" className="text-xs text-gray-400">
                                  Inactive
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-gray-400 font-mono">{child.slug}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {child.product_count !== undefined && (
                            <Badge variant="outline">
                              {child.product_count} products
                            </Badge>
                          )}
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => handleEditCategory(child)}
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-red-500 hover:text-red-600 hover:bg-red-50"
                              onClick={() => handleDeleteCategory(child.id, child.name)}
                              disabled={deletingId === child.id}
                            >
                              {deletingId === child.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" />
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => !submitting && setShowModal(false)}
          />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md p-6 m-4">
            <h2 className="text-lg font-semibold mb-4">
              {editingId ? "Edit Category" : "Add Category"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Name *</label>
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Category name"
                  required
                  disabled={submitting}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Slug</label>
                <Input
                  name="slug"
                  value={formData.slug}
                  onChange={handleInputChange}
                  placeholder="category-slug (auto-generated from name)"
                  disabled={submitting}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Category description"
                  rows={3}
                  disabled={submitting}
                  className="flex w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm disabled:opacity-50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Parent Category</label>
                <select
                  name="parentId"
                  value={formData.parentId}
                  onChange={handleInputChange}
                  disabled={submitting}
                  className="flex h-9 w-full rounded-md border border-gray-200 bg-white px-3 py-1 text-sm disabled:opacity-50"
                >
                  <option value="">None (Top Level)</option>
                  {parentOptions
                    .filter((cat) => cat.id !== editingId)
                    .map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="isActive"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                  disabled={submitting}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <label htmlFor="isActive" className="text-sm font-medium">
                  Active
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowModal(false)}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingId ? "Update" : "Create"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
