import React, { useId, useState } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

export function BlueGradient({ from, to }) {
  const id = "surface-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [size, setSize] = useState(null);
  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setSize((previous) =>
          previous?.width === width && previous?.height === height
            ? previous
            : { width, height },
        );
      }}
    >
      {size && (
        <Svg pointerEvents="none" width={size.width} height={size.height}>
          <Defs>
            <LinearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={from} />
              <Stop offset="100%" stopColor={to} />
            </LinearGradient>
          </Defs>
          <Rect
            width={size.width}
            height={size.height}
            fill={"url(#" + id + ")"}
          />
        </Svg>
      )}
    </View>
  );
}
