export const levels = [
  {
    id: 1,
    name: "레벨 1",
    title: "세 곳 라벨 모으기",
    sourceGlyph: "◆",
    branchLabels: ["계산대", "창고", "문 앞"],
    requiredTiles: [
      { id: "tone", label: "주소 라벨", glyph: "●", tone: "a" },
      { id: "path", label: "배송 구역", glyph: "━", tone: "b" },
      { id: "state", label: "검수 도장", glyph: "✓", tone: "c" },
    ],
    distractorTiles: [],
  },
  {
    id: 2,
    name: "레벨 2",
    title: "중복 라벨 정리",
    sourceGlyph: "⬟",
    branchLabels: ["옛 라벨함", "손메모", "별도 프린터"],
    requiredTiles: [
      { id: "tone", label: "주소 라벨", glyph: "●", tone: "a" },
      { id: "path", label: "배송 구역", glyph: "━", tone: "b" },
      { id: "rank", label: "출고 번호", glyph: "3", tone: "c" },
    ],
    distractorTiles: [
      { id: "shadow-tone", label: "중복 라벨", glyph: "×", tone: "d" },
    ],
  },
  {
    id: 3,
    name: "레벨 3",
    title: "출고대 완성",
    sourceGlyph: "✦",
    branchLabels: ["메모 더미", "복사 라벨", "옆 작업대"],
    requiredTiles: [
      { id: "tone", label: "주소 라벨", glyph: "●", tone: "a" },
      { id: "path", label: "배송 구역", glyph: "━", tone: "b" },
      { id: "state", label: "검수 도장", glyph: "✓", tone: "c" },
      { id: "rank", label: "출고 번호", glyph: "3", tone: "a" },
    ],
    distractorTiles: [
      { id: "old-rank", label: "낡은 번호표", glyph: "!", tone: "d" },
    ],
  },
];
