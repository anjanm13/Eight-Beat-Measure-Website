import type { Member } from "@/types";

// Voice parts are TTBB (Tenor I, Tenor II, Baritone, Bass).
// Individual photos: add to /public/members/ and update imageUrl.
// Members without individual photos use the group photo as placeholder.
const GROUP_PHOTO = "/group-photo.png";

export const members: Member[] = [
  {
    id: "1",
    name: "André Williams",
    voicePart: "Bass",
    imageUrl: GROUP_PHOTO,
  },
  {
    id: "2",
    name: "David Niemi",
    voicePart: "Tenor II",
    role: "Unc",
    imageUrl: GROUP_PHOTO,
  },
  {
    id: "3",
    name: "Cameron Wiseman",
    voicePart: "Tenor II",
    imageUrl: GROUP_PHOTO,
  },
    {
    id: "4",
    name: "Jackie Green",
    voicePart: "Bass",
    role: "President",
    imageUrl: GROUP_PHOTO,
  },
  {
    id: "5",
    name: "Christian Deas",
    voicePart: "Baritone",
    role: "Music Director",
    imageUrl: GROUP_PHOTO,
  },
  {
    id: "6",
    name: "Thomas Versantvoort",
    voicePart: "Bass",
    role: "Business Manager",
    imageUrl: GROUP_PHOTO,
  },
    {
    id: "7",
    name: "Dyon Last Name",
    voicePart: "Tenor II",
    imageUrl: GROUP_PHOTO,
  },
  {
    id: "8",
    name: "Anna Widger",
    voicePart: "Tenor I",
    role: "Choreo Director",
    imageUrl: GROUP_PHOTO,
  },
  {
    id: "9",
    name: "Asher Philyaw",
    voicePart: "Baritone",
    role: "Social Media Manager",
    imageUrl: GROUP_PHOTO,
  },
  {
    id: "10",
    name: "Evan Sukhenko",
    voicePart: "Tenor II",
    imageUrl: GROUP_PHOTO,
  },
  {
    id: "11",
    name: "Ben Last Name",
    voicePart: "Tenor I",
    imageUrl: GROUP_PHOTO,
  },
  {
    id: "12",
    name: "Lucas Kline",
    voicePart: "Baritone",
    role: "Secretary",
    imageUrl: GROUP_PHOTO,
  },

];
