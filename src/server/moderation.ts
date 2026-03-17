const blocklist = [
  'fuck', 'shit', 'ass', 'bitch', 'dick', 'cunt', 'nigger', 'faggot',
  'retard', 'kill yourself', 'kys', 'suicide', 'nazi',
];

export function containsBlockedContent(text: string): boolean {
  const lower = text.toLowerCase();
  return blocklist.some((word) => lower.includes(word));
}
