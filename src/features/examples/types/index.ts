import { z } from "zod";

export const exampleItemSchema = z.object({
  id: z.number(),
  title: z.string().min(5, "Title must be at least 5 characters long"),
  body: z.string().min(10, "Content must be at least 10 characters long"),
  userId: z.number().default(1),
  author: z.object({
    name: z.string().min(2, "Author name is required"),
    email: z.email("Invalid email address"),
    avatarBg: z.string().default("bg-orange-500/10 text-orange-600 dark:text-orange-400"),
    avatarText: z.string().min(1).max(3).default("EW"),
  }),
  category: z.enum(["Templates", "Design Systems", "Components", "Marketing", "Integrations"], {
    error: "Please select a valid category",
  }),
  status: z.enum(["published", "draft", "archived"], {
    error: "Please select a valid status",
  }),
  createdAt: z.string(),
  views: z.number().nonnegative().default(0),
  amount: z.number().positive("Amount must be greater than 0"),
});

export const exampleFormSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters long"),
  body: z.string().min(10, "Content must be at least 10 characters long"),
  authorName: z.string().min(2, "Author name is required"),
  authorEmail: z.email("Invalid email address"),
  category: z.enum(["Templates", "Design Systems", "Components", "Marketing", "Integrations"], {
    error: "Please select a valid category",
  }),
  status: z.enum(["published", "draft", "archived"], {
    error: "Please select a valid status",
  }),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
});

export type ExampleItem = z.infer<typeof exampleItemSchema>;
export type ExampleFormData = z.infer<typeof exampleFormSchema>;

export interface ExampleTableFilter {
  search: string;
  status: string;
  category: string;
  page: number;
  pageSize: number;
}
