export interface DetectiveRank {
  min: number;
  name: string;
}

export const DETECTIVE_RANKS: DetectiveRank[] = [
  { min: 0, name: 'Văn phòng mới treo biển' },
  { min: 60, name: 'Bắt đầu có người nhắc tên' },
  { min: 150, name: 'Thám tử có tiếng trong vùng' },
  { min: 300, name: 'Văn phòng danh giá' },
  { min: 500, name: 'Huyền thoại phố Bến Đá' },
];

export function getRankForReputation(reputation: number): DetectiveRank {
  let current = DETECTIVE_RANKS[0];
  for (const rank of DETECTIVE_RANKS) {
    if (reputation >= rank.min) {
      current = rank;
    }
  }
  return current;
}
