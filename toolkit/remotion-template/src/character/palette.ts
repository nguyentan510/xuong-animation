/** Bảng màu nhân vật: base / shadow / highlight cho từng vùng (cel shading 3 tông, sáng từ trái trên) */
export type CharacterPalette = {
  skin: [string, string, string];
  hair: [string, string, string];
  top: [string, string, string];
  eye: string;
  lip: string;
  blush: string;
  line: string;
};

export const MAI: CharacterPalette = {
  skin: ["#F1C29C", "#D89A74", "#FFE2C8"],
  hair: ["#3A2317", "#24140C", "#6E4430"],
  top: ["#D9A441", "#A9771F", "#F2C76A"],
  eye: "#3A2316",
  lip: "#B8574A",
  blush: "#F08F7A",
  line: "#2A170D",
};
