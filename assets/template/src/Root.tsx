import React from "react";
import { Composition } from "remotion";
import { HarmonyWeekly } from "./Video";
import { TOTAL_FRAMES } from "./timeline";
import { FPS, H, W } from "./theme";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="HarmonyWeekly"
    component={HarmonyWeekly}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={W}
    height={H}
  />
);
