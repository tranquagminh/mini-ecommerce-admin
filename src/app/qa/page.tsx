"use client";

import { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Search,
  HelpCircle,
  MessageCircle,
  Send,
  Clock,
  CheckCircle,
  Loader2,
  Trash2,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import { qaApi } from "@/lib/api";
import type { QA, QAStatus } from "@/types";

export default function QAPage() {
  const [qaList, setQaList] = useState<QA[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<QAStatus | "">("");
  const [answeringId, setAnsweringId] = useState<number | null>(null);
  const [answerText, setAnswerText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fetchQAList = useCallback(async () => {
    try {
      setLoading(true);
      const response = await qaApi.list({
        status: statusFilter || undefined,
        page: 1,
        limit: 50,
      });
      setQaList(response.data || []);
    } catch (error) {
      console.error("Failed to fetch Q&A:", error);
      toast.error("Failed to load Q&A list");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchQAList();
  }, [fetchQAList]);

  // Filter by search query locally
  const filteredQA = qaList.filter((qa) => {
    const matchesSearch =
      (qa.user_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (qa.product_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      qa.question.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const handleSubmitAnswer = async (id: number) => {
    if (!answerText.trim()) {
      toast.error("Please enter an answer");
      return;
    }

    try {
      setSubmitting(true);
      const adminUser = JSON.parse(localStorage.getItem("admin_user") || "{}");
      const adminId = adminUser.id || 1;
      await qaApi.answer(id, answerText, adminId);
      toast.success("Answer submitted successfully");
      setAnsweringId(null);
      setAnswerText("");
      fetchQAList(); // Refresh the list
    } catch (error) {
      console.error("Failed to submit answer:", error);
      toast.error("Failed to submit answer");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this question?")) return;

    try {
      await qaApi.delete(id);
      toast.success("Question deleted successfully");
      fetchQAList();
    } catch (error) {
      console.error("Failed to delete question:", error);
      toast.error("Failed to delete question");
    }
  };

  return (
    <AdminLayout title="Q&A" description="Manage product questions and answers">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
              <HelpCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{qaList.length}</p>
              <p className="text-sm text-gray-500">Total Questions</p>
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
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {qaList.filter((q) => q.status === "pending").length}
              </p>
              <p className="text-sm text-gray-500">Pending</p>
            </div>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer hover:shadow-md ${
            statusFilter === "answered" ? "ring-2 ring-green-500" : ""
          }`}
          onClick={() => setStatusFilter(statusFilter === "answered" ? "" : "answered")}
        >
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100 text-green-600">
              <CheckCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {qaList.filter((q) => q.status === "answered").length}
              </p>
              <p className="text-sm text-gray-500">Answered</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search questions..."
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

      {/* Q&A List */}
      {!loading && (
        <div className="space-y-4">
          {filteredQA.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-gray-500">
                No questions found
              </CardContent>
            </Card>
          ) : (
            filteredQA.map((qa) => (
              <Card key={qa.id}>
                <CardContent className="p-4">
                  {/* Question */}
                  <div className="flex items-start gap-3 mb-4">
                    <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                      <HelpCircle className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">{qa.user_name || "Anonymous"}</span>
                        <span className="text-gray-400">•</span>
                        <span className="text-sm text-blue-600 hover:underline cursor-pointer">
                          {qa.product_name || `Product #${qa.product_id}`}
                        </span>
                        <Badge
                          variant={qa.status === "answered" ? "success" : "warning"}
                          className="ml-auto"
                        >
                          {qa.status === "answered" ? "Answered" : "Pending"}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500 hover:text-red-700"
                          onClick={() => handleDelete(qa.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <p className="text-gray-700">{qa.question}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {qa.created_at && formatDate(qa.created_at)}
                      </p>
                    </div>
                  </div>

                  {/* Answer */}
                  {qa.answer && (
                    <div className="flex items-start gap-3 ml-10 p-3 bg-green-50 rounded-lg">
                      <div className="p-2 rounded-full bg-green-100 text-green-600">
                        <MessageCircle className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-green-700">
                            {qa.answered_by_name || "Admin"}
                          </span>
                          <span className="text-xs text-gray-500">
                            {qa.answered_at && formatDate(qa.answered_at)}
                          </span>
                        </div>
                        <p className="text-gray-700">{qa.answer}</p>
                      </div>
                    </div>
                  )}

                  {/* Answer Form */}
                  {qa.status === "pending" && answeringId === qa.id && (
                    <div className="ml-10 mt-4">
                      <Textarea
                        placeholder="Type your answer here..."
                        value={answerText}
                        onChange={(e) => setAnswerText(e.target.value)}
                        rows={3}
                        className="mb-2"
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setAnsweringId(null);
                            setAnswerText("");
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleSubmitAnswer(qa.id)}
                          disabled={submitting}
                        >
                          {submitting ? (
                            <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                          ) : (
                            <Send className="h-4 w-4 mr-1" />
                          )}
                          Submit Answer
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Reply Button */}
                  {qa.status === "pending" && answeringId !== qa.id && (
                    <div className="ml-10 mt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setAnsweringId(qa.id)}
                      >
                        <MessageCircle className="h-4 w-4 mr-1" />
                        Reply
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </AdminLayout>
  );
}
