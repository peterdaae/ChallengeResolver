// Popup for writing or editing one comment. Based on the lecturers CommentModal
// (Session 6/10), restyled with NativeWind and with error handling added.
import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

type CommentModalProps = {
  visible: boolean;
  // Existing text when editing, empty when adding a new comment
  initialText?: string;
  onClose: () => void;
  // Returns a Promise so the modal can show a spinner until the write is done
  onSubmit: (text: string) => Promise<void>;
};


// A small popup for typing one comment. It owns its own text state and
// clears itself whenever it closes, so the parent only handles the result.
export default function CommentModal({ visible, initialText = "", onClose, onSubmit }: CommentModalProps) {
  const [text, setText] = useState(initialText);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const isEditing = initialText.length > 0;

  // Re-fill the box each time the modal opens
  useEffect(() => {
    if (visible) {
      setText(initialText);
      setError("");
    }
  }, [visible, initialText]);

  async function handleSubmit() {
    const trimmed = text.trim();
    if (!trimmed) {
      setError("Write something first.");
      return;
    }
    setSaving(true);
    try {
      await onSubmit(trimmed);
      setText("");
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the comment.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-center bg-black/50 p-6">
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <View className="mx-auto w-full max-w-md rounded-md bg-white p-5">
            <Text className="text-center text-base font-bold text-green-950">
              {isEditing ? "Edit comment" : "Add a comment"}
            </Text>
            <TextInput
              className="mt-3 min-h-[90px] rounded-md border border-emerald-900/15 bg-[#EEF2EA] p-3 text-base text-green-950"
              placeholder="Write your comment…"
              placeholderTextColor="#78716C"
              value={text}
              onChangeText={setText}
              multiline
              autoFocus
              editable={!saving}
              textAlignVertical="top"
            />
            {error !== "" && <Text className="mt-2 text-sm text-red-700">{error}</Text>}
            <View className="mt-4 flex-row gap-3">
              <TouchableOpacity
                className="flex-1 items-center rounded-md bg-stone-200 py-3"
                onPress={onClose}
                disabled={saving}
              >
                <Text className="font-bold text-stone-700">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 items-center rounded-md bg-emerald-800 py-3"
                onPress={handleSubmit}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text className="font-bold text-white">{isEditing ? "Save" : "Add"}</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}