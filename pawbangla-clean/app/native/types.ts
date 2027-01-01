export type Adoption = { id: string; petName: string; species: string; age: string; area: string; details: string; photoUrl: string; createdAt: number; approvedAt: number; likeCount: number; likedByMe: boolean; whatsapp?: string };
export type AdoptionFeed = { listings: Adoption[]; identityChecked: boolean };
export type CommunityPost = { id: string; petName: string; caption: string; photoUrl: string; createdAt: number; approvedAt: number; likeCount: number; likedByMe: boolean };
export type DirectoryEntry = { id: string; name: string; description: string; serviceType: string; category: string; division: string; coverage: string; address: string; phone: string; phoneDisplay: string; sourceUrl: string; sourceLabel: string; mapsUrl: string; lastCheckedDate: string; verificationStatus: string };
export type SosAlert = { id: string; type: string; species: string; catDescription: string; eventTime: string; location: string; photoUrl: string | null; mapUrl: string; canResolve: boolean; createdAt: number; approvedAt: number };
export type MemberAccount = { exists: boolean; email: string; account?: { displayName: string; division: string; createdAt: number }; adoptionEligibleAt?: number; canPostAdoption?: boolean };
export type Session = { authenticated: boolean; email: string | null; deletionStatus: string | null };
