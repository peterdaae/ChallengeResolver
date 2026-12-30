import { View } from "react-native";
import React from "react";

// Empty view used to add space between elements, borrowed from the lecturer's code due to being a good component for use
type SpacerProps = { height?: number; width?: number; testID?: string };

export default function Spacer({ height = 16, width, testID }: SpacerProps) {
  return <View style={{ height, width }} testID={testID} />;
}
