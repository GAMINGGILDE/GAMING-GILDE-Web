import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const tutorial = defineCollection({
  loader: glob({ base: "./src/content/tutorial", pattern: "**/*.md" }),
  schema: z.object({
    order: z.number().int().positive(),
    title: z.string(),
    icon: z.enum(["Wand", "Shield", "Hammer", "UserRound", "Map", "Vote"]),
    meta: z.string(),
    open: z.boolean().optional(),
    actions: z
      .array(
        z.object({
          label: z.string(),
          target: z.enum(["rules", "commands", "vote", "dynmap", "discord"]),
          variant: z.enum(["primary", "secondary", "ghost"]),
          icon: z.enum(["ArrowRight", "Shield", "Hammer", "Map", "Vote"]).optional(),
        }),
      )
      .optional(),
  }),
});

export const collections = { tutorial };
