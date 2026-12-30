// EPISODE 1. To make a new episode, you only need to change this file.
export type Name = "Mum" | "Dad" | "Lily" | "Sam";

export type Scene = {
  who: Name;
  text: string;
  sky: "day" | "rain" | "night";
  x: [number, number, number, number]; // where Mum, Dad, Lily, Sam stand
  look: number;      // everyone turns to face this spot
  bend?: Name;       // who bends down
  reach?: Name[];    // who stretches out an arm
  holder?: Name;     // who holds the seed
  plant?: string;    // what is on the ground
  verse?: string;    // shows a Bible verse card
};

export const title = "The Tiny Seed";
export const episode = "Episode 1: God makes things grow";

export const scenes: Scene[] = [
  { who: "Lily", text: "Daddy, look! A tiny seed!", sky: "day", x: [40, 95, 215, 315], look: 180, plant: "🌰", reach: ["Lily"] },
  { who: "Lily", text: "I will bring it to you.", sky: "day", x: [40, 95, 160, 315], look: 185, bend: "Lily", holder: "Lily" },
  { who: "Dad", text: "It is small, but God has big plans for it.", sky: "day", x: [40, 110, 165, 315], look: 140, holder: "Lily", reach: ["Lily", "Dad"] },
  { who: "Sam", text: "Can we plant it? Please!", sky: "day", x: [40, 110, 165, 260], look: 165, holder: "Lily", reach: ["Sam"] },
  { who: "Dad", text: "Yes! We dig, we plant, and we pray.", sky: "day", x: [40, 135, 240, 310], look: 185, bend: "Dad", plant: "🌰" },
  { who: "Mum", text: "Now the rain is giving it a drink.", sky: "rain", x: [65, 125, 250, 310], look: 185, plant: "🌱", reach: ["Mum"] },
  { who: "Sam", text: "I am waiting. Is it ready yet?", sky: "night", x: [50, 110, 250, 290], look: 185, plant: "🌱" },
  { who: "Mum", text: "Be patient, my love. God is still working.", sky: "night", x: [235, 80, 130, 290], look: 260, plant: "🌿" },
  { who: "Lily", text: "Wake up! Look how big it is!", sky: "day", x: [40, 100, 255, 315], look: 185, plant: "🌻", reach: ["Lily", "Sam"] },
  { who: "Dad", text: "We planted and watered, but God made it grow.", sky: "day", x: [50, 110, 250, 310], look: 185, plant: "🌻",
    verse: "“I have planted, Apollos watered; but God gave the increase.” 1 Corinthians 3:6 (KJV)" },
  { who: "Mum", text: "God is helping you grow too. Little by little.", sky: "day", x: [120, 70, 240, 300], look: 200, plant: "🌻", reach: ["Mum"],
    verse: "“This is the day which the LORD hath made; we will rejoice and be glad in it.” Psalm 118:24 (KJV)" },
];