// Comments on a challenge: list, add, edit and delete (only your own).
// Structure from the lecturers CommentsSection (Session 6/10). Here the component
// also loads the comments itself, so the details screen only needs <CommentsSection challengeId=... />.
import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { addComment, deleteComment, getCommentsForChallenge, updateComment } from "@/api/commentApi";
import { CommentObject } from "@/utils/commentData";
import CommentModal from "@/components/CommentModal";

export default function CommentsSection({ challengeId }: { challengeId: string }) {
  const { user } = useAuth();
  const [comments, setComments] = useState<CommentObject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  // The comment being edited, or null when the modal adds a new one
  const [editing, setEditing] = useState<CommentObject | null>(null);

  async function loadComments() {
    try {
      setError("");
      setComments(await getCommentsForChallenge(challengeId));
    } catch {
      setError("Could not load comments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadComments();
  }, [challengeId]);

  function openAdd() {
    setEditing(null);
    setModalVisible(true);
  }

  function openEdit(comment: CommentObject) {
    setEditing(comment);
    setModalVisible(true);
  }

  // One modal, two jobs: add when nothing is selected, otherwise edit
  async function handleSubmit(text: string) {
    if (editing) {
      await updateComment(editing.id, text);
    } else {
      await addComment(challengeId, text);
    }
    await loadComments();
  }

  async function handleDelete(commentId: string) {
    try {
      await deleteComment(commentId);
      await loadComments();
    } catch {
      setError("Could not delete the comment.");
    }
  }

  return (
    <View className="mx-4 mt-5 rounded-md border border-emerald-900/15 bg-white p-5">
      <View className="flex-row items-center justify-between">
        <Text className="text-xs font-bold uppercase tracking-widest text-stone-500">
          Comments ({comments.length})
        </Text>
        <TouchableOpacity className="flex-row items-center" onPress={openAdd}>
          <Ionicons name="add-circle-outline" size={18} color="#065F46" />
          <Text className="ml-1 text-sm font-bold text-emerald-800">Add comment</Text>
        </TouchableOpacity>
      </View>

      {error !== "" && <Text className="mt-3 text-sm text-red-700">{error}</Text>}

      {loading ? (
        <ActivityIndicator className="mt-4" size="small" color="#065F46" />
      ) : comments.length === 0 ? (
        <Text className="mt-3 text-sm text-stone-500">No comments yet. Be the first!</Text>
      ) : (
        comments.map((item) => (
          <View key={item.id} className="mt-3 flex-row items-start rounded-md bg-emerald-50 p-3">
            <View className="flex-1">
              <Text className="text-xs font-bold text-emerald-800">{item.comment.authorName}</Text>
              <Text className="mt-0.5 text-sm leading-5 text-green-950">{item.comment.comment}</Text>
            </View>
            {/* Edit and delete only on your own comments */}
            {item.comment.authorId === user?.uid && (
              <View className="ml-2 flex-row items-center gap-3">
                <TouchableOpacity onPress={() => openEdit(item)}>
                  <Ionicons name="pencil" size={16} color="#065F46" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id)}>
                  <Ionicons name="trash-outline" size={16} color="#B91C1C" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))
      )}

      <CommentModal
        visible={modalVisible}
        initialText={editing?.comment.comment ?? ""}
        onClose={() => setModalVisible(false)}
        onSubmit={handleSubmit}
      />
    </View>
  );
}