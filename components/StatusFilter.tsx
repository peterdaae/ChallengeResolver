import React from "react";
import { ScrollView, TouchableOpacity, Text, View, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { StatusFilter as StatusFilterValue } from "@/utils/challengeData";

// Filter chips for Home. Built like the lecturer's SortButton: the parent owns the
// state and passes value + onChange, so this component only shows the choice.
type Props = {
  value: StatusFilterValue;
  onChange: (value: StatusFilterValue) => void;
  counts: Record<StatusFilterValue, number>;
};

// Filters with the value we filter on and the label shown on the chip.
const OPTIONS: { value: StatusFilterValue; label: string }[] = [
  { value: "all", label: "All" },
  { value: "not_started", label: "Not started" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
];

export default function StatusFilter({ value, onChange, counts }: Props) {

  // iOS only one chip is shown, and each tap moves to the next filter, like SortButton.
  if (Platform.OS !== "web") {
    const index = OPTIONS.findIndex((o) => o.value === value);
    const current = OPTIONS[index];
    const next = OPTIONS[(index + 1) % OPTIONS.length];

    return (
      <View className="flex-row px-4">
        <TouchableOpacity
            onPress={() => onChange(next.value)}
            className="w-48 flex-row items-center rounded-md border border-emerald-800 bg-emerald-800 px-4 py-2.5"
        >
          <Ionicons name="funnel" size={14} color="#A7F3D0" />
          <Text className="ml-2 text-sm font-bold text-white">{current.label}</Text>
          <Text className="ml-1.5 text-xs font-semibold text-emerald-200">{counts[current.value]}</Text>
          <Ionicons name="chevron-forward" size={16} color="#A7F3D0" style={{ marginLeft: 8 }} />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    // web showS every filter as a chip in a row that scrolls sideways
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2 px-4"
    >
      {OPTIONS.map((option) => {
        const active = option.value === value;
        return (
          <TouchableOpacity
            key={option.value}
            onPress={() => onChange(option.value)}
            className={`flex-row items-center rounded-md border px-3 py-2 ${
              active ? "border-emerald-800 bg-emerald-800" : "border-emerald-900/15 bg-white"
            }`}
          >
            <Text className={`text-sm font-bold ${active ? "text-white" : "text-green-950"}`}>
              {option.label}
            </Text>
            <Text className={`ml-1.5 text-xs font-semibold ${active ? "text-emerald-200" : "text-stone-500"}`}>
              {counts[option.value]}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}