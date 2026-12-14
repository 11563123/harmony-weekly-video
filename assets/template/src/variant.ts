import content from "./content.json";

/**
 * 版本开关：content.json 里写 "variant": "v2" 即启用 v2 皮肤。
 * 只影响「外观与动效表达」，不改结构、文案、时长与音频。
 */
export const V2 = (content as { variant?: string }).variant === "v2";
