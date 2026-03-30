"use client";

import { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  CheckCircle,
  XCircle,
  Star,
  MessageSquare,
  Eye,
  Loader2,
  Trash2,
  Send,
  MessageCircle,
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import { reviewApi } from "@/lib/api";
import type { Review, ReviewStatus } from "@/types";

const statusConfig: Record<
  string,
  { label: string; variant: "default" | "success" | "destructive" | "warning" }
> = {
  pending: { label: "Pending", variant: "warning" },
  approved: { label: "Approved", variant: "success" },
  rejected: { label: "Rejected", variant: "destructive" },
};

export default function CommentsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | "">(""); 
  const [replyingId, setReplyingId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");
  const [submittingReply, setSubmittingReply] = useState(false);

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const response = await reviewApi.list({
        status: statusFilter || undefined,
        page: 1,
        limit: 50,
      });
      setReviews(response.data || []);
    } catch (error) {
      console.error("Failed to fetch reviews:", error);
      toast.error("Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const filteredReviews = reviews.filter((review) => {
    if (!searchQuery) return true;
    const matchesSearch =
      (review.user_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (review.product_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const handleApprove = async (id: number) => {
    try {
      await reviewApi.updateStatus(id, "approved");
      toast.success("Review approved");
      fetchReviews();
    } catch (error) {
      console.error("Failed to approve review:", error);
      toast.error("Failed to approve review");
    }
  };

  const handleReject = async (id: number) => {
    try {
      await reviewApi.updateStatus(id, "rejected");
      toast.success("Review rejected");
      fetchReviews();
    } catch (error) {
      console.error("Failed to reject review:", error);
      toast.error("Failed to reject review");
    }
  };

  const handleReply = async (id: number) => {
    if (!replyText.trim()) {
      toast.error("Please enter a reply");
      return;
    }
    try {
      setSubmittingReply(true);
      await reviewApi.addReply(id, replyText);
      toast.success("Reply added successfully");
      setReplyingId(null);
      setReplyText("");
      fetchReviews();
    } catch {
      toast.error("Failed to add reply");
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this review?")) return;
    try {
      await reviewApi.delete(id);
      toast.success("Review deleted");
      fetchReviews();
    } catch (error) {
      console.error("Failed to delete review:", error);
      toast.error("Failed to delete review");
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <AdminLayout title="Reviews" description="Manage product reviews and comments">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{reviews.length}</p>
              <p className="text-sm text-gray-500">Total</p>
            </div>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer hover:shadow-md ${
            statusFilter === "pending" ? "ring-2 ring-yellow-500" : ""
          }`}
          onClick={() => setStatusFilter(statusFilter === "pending" ? "" : "pending")}
        >
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-yellow-100 text-yellow-600">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {reviews.filter((c) => c.status === "pending").length}
              </p>
              <p className="text-sm text-gray-500">Pending</p>
            </div>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer hover:shadow-md ${
            statusFilter === "approved" ? "ring-2 ring-green-500" : ""
          }`}
          onClick={() => setStatusFilter(statusFilter === "approved" ? "" : "approved")}
        >
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100 text-green-600">
              <CheckCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {reviews.filter((c) => c.status === "approved").length}
              </p>
              <p className="text-sm text-gray-500">Approved</p>
            </div>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer hover:shadow-md ${
            statusFilter === "rejected" ? "ring-2 ring-red-500" : ""
          }`}
          onClick={() => setStatusFilter(statusFilter === "rejected" ? "" : "rejected")}
        >
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-100 text-red-600">
              <XCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {reviews.filter((c) => c.status === "rejected").length}
              </p>
              <p className="text-sm text-gray-500">Rejected</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search reviews..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      )}

      {/* Reviews List */}
      {!loading && (
        <div className="space-y-4">
          {filteredReviews.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-gray-500">
                No reviews found
              </CardContent>
            </Card>
          ) : (
            filteredReviews.map((review) => {
              const status = statusConfig[review.status] || statusConfig.pending;
              return (
                <Card key={review.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        {/* Header */}
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-medium">
                            {(review.user_name || "A")[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium">{review.user_name || "Anonymous"}</p>
                            <p className="text-xs text-gray-500">
                              User #{review.user_id}
                            </p>
                          </div>
                          <Badge variant={status.variant} className="ml-auto">
                            {status.label}
                          </Badge>
                        </div>

                        {/* Product & Rating */}
                        <div className="flex items-center gap-4 mb-2 text-sm">
                          <span className="text-blue-600 hover:underline cursor-pointer">
                            {review.product_name || `Product #${review.product_id}`}
                          </span>
                          {renderStars(review.rating)}
                          <span className="text-gray-500">
                            {review.created_at && formatDate(review.created_at)}
                          </span>
                          {review.is_verified_purchase && (
                            <Badge variant="secondary" className="text-xs">
                              Verified Purchase
                            </Badge>
                          )}
                        </div>

                        {/* Title */}
                        {review.title && (
                          <p className="font-medium text-gray-800 mb-1">{review.title}</p>
                        )}

                        {/* Content */}
                        <p className="text-gray-700">{review.content}</p>

                        {/* Admin Reply */}
                        {review.admin_reply && (
                          <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                            <p className="text-xs text-blue-600 font-medium mb-1">Admin Reply:</p>
                            <p className="text-sm text-gray-700">{review.admin_reply}</p>
                          </div>
                        )}

                        {/* Reply Input */}
                        {replyingId === review.id && (
                          <div className="mt-3 p-3 border rounded-lg space-y-2">
                            <Textarea
                              placeholder="Type your reply..."
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              rows={3}
                            />
                            <div className="flex gap-2 justify-end">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setReplyingId(null);
                                  setReplyText("");
                                }}
                              >
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                disabled={submittingReply}
                                onClick={() => handleReply(review.id)}
                              >
                                {submittingReply ? (
                                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                                ) : (
                                  <Send className="h-4 w-4 mr-1" />
                                )}
                                Send Reply
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2">
                        {review.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-green-600 hover:bg-green-50"
                              onClick={() => handleApprove(review.id)}
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 hover:bg-red-50"
                              onClick={() => handleReject(review.id)}
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Reject
                            </Button>
                          </>
                        )}
                        {!review.admin_reply && replyingId !== review.id && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-blue-600 hover:bg-blue-50"
                            onClick={() => {
                              setReplyingId(review.id);
                              setReplyText("");
                            }}
                          >
                            <MessageCircle className="h-4 w-4 mr-1" />
                            Reply
                          </Button>
                        )}
                        <Link href={`/products/${review.product_id}`}>
                          <Button size="sm" variant="ghost">
                            <Eye className="h-4 w-4 mr-1" />
                            View Product
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-500 hover:text-red-700"
                          onClick={() => handleDelete(review.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}
    </AdminLayout>
  );
}
