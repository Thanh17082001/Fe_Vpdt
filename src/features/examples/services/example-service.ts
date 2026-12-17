import { serverEnv } from "@/lib/env";
import { type ExampleItem, type ExampleFormData } from "../types";

/**
 * Service chuẩn Senior Frontend Architecture:
 * - Tách biệt logic truy xuất dữ liệu (Data Access Layer).
 * - Kết hợp bộ nhớ đệm giả lập in-memory kết hợp Placeholder API JSONPlaceholder.
 * - Tuân thủ CRUD methods: getAll, getById, create, update, delete, bulkDelete.
 */

const authors = [
  {
    name: "Emma Wilson",
    email: "emma.w@example.com",
    avatarBg: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    avatarText: "EW",
  },
  {
    name: "Alex Rivers",
    email: "alex.r@example.com",
    avatarBg: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    avatarText: "AR",
  },
  {
    name: "Sophia Chen",
    email: "sophia.c@example.com",
    avatarBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    avatarText: "SC",
  },
  {
    name: "Lucas Vance",
    email: "lucas.v@example.com",
    avatarBg: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    avatarText: "LV",
  },
  {
    name: "Elena Rostova",
    email: "elena.r@example.com",
    avatarBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    avatarText: "ER",
  },
];

const categories = [
  "Templates",
  "Design Systems",
  "Components",
  "Marketing",
  "Integrations",
] as const;
const statuses = ["published", "draft", "archived"] as const;

/** Cyclic pick: the modulo keeps the index in range, so the result is never undefined. */
const cycle = <T>(list: readonly T[], idx: number): T => list[idx % list.length] as T;

interface PlaceholderPost {
  id: number;
  userId: number;
  title: string;
  body: string;
}

// In-memory persistent cache across mock requests during session
let memoryData: ExampleItem[] | null = null;

async function fetchFromPlaceholder(): Promise<ExampleItem[]> {
  try {
    const res = await fetch(`${serverEnv.API_BASE_URL}/posts?_limit=15`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      throw new Error(`API Error: ${res.statusText}`);
    }

    const posts = (await res.json()) as PlaceholderPost[];

    return posts.map((post, idx) => {
      const author = cycle(authors, idx);
      const category = cycle(categories, idx);
      return {
        id: post.id,
        title: post.title,
        body: post.body,
        userId: post.userId,
        author,
        category,
        status: cycle(statuses, idx),
        createdAt: new Date(Date.now() - idx * 86400000).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        views: Math.floor(120 + ((idx * 47) % 1800)),
        amount: Number((49.99 + idx * 25.5).toFixed(2)),
      };
    });
  } catch (error) {
    console.error("Failed to fetch initial mock data from JSONPlaceholder:", error);
    return [];
  }
}

export const ExampleService = {
  /**
   * READ: Lấy toàn bộ danh sách
   */
  async getAll(): Promise<ExampleItem[]> {
    if (!memoryData) {
      memoryData = await fetchFromPlaceholder();
    }
    return [...memoryData];
  },

  /**
   * READ: Lấy chi tiết một mục theo ID
   */
  async getById(id: number): Promise<ExampleItem | null> {
    const all = await this.getAll();
    const item = all.find((x) => x.id === id);
    return item ? { ...item } : null;
  },

  /**
   * CREATE: Tạo một mục mới
   */
  async create(formData: ExampleFormData): Promise<ExampleItem> {
    const all = await this.getAll();
    const newId = all.length > 0 ? Math.max(...all.map((x) => x.id)) + 1 : 1;

    // Phân tích avatar initials từ tên
    const nameParts = formData.authorName.trim().split(" ");
    const first = nameParts.at(0)?.charAt(0) ?? "";
    const last = nameParts.at(-1)?.charAt(0) ?? "";
    const initials =
      nameParts.length > 1
        ? (first + last).toUpperCase()
        : formData.authorName.slice(0, 2).toUpperCase();

    const newItem: ExampleItem = {
      id: newId,
      title: formData.title,
      body: formData.body,
      userId: 1,
      author: {
        name: formData.authorName,
        email: formData.authorEmail,
        avatarBg: "bg-primary/10 text-primary",
        avatarText: initials,
      },
      category: formData.category,
      status: formData.status,
      createdAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      views: 0,
      amount: formData.amount,
    };

    memoryData = [newItem, ...all];
    return newItem;
  },

  /**
   * UPDATE: Cập nhật mục đã có
   */
  async update(id: number, formData: ExampleFormData): Promise<ExampleItem | null> {
    const all = await this.getAll();
    const index = all.findIndex((x) => x.id === id);
    const existing = all[index];
    if (index === -1 || !existing) return null;

    const updated: ExampleItem = {
      ...existing,
      title: formData.title,
      body: formData.body,
      author: {
        ...existing.author,
        name: formData.authorName,
        email: formData.authorEmail,
      },
      category: formData.category,
      status: formData.status,
      amount: formData.amount,
    };

    all[index] = updated;
    memoryData = [...all];
    return updated;
  },

  /**
   * DELETE: Xóa 1 mục
   */
  async delete(id: number): Promise<boolean> {
    const all = await this.getAll();
    const initialLen = all.length;
    memoryData = all.filter((x) => x.id !== id);
    return memoryData.length < initialLen;
  },

  /**
   * DELETE: Xóa nhiều mục cùng lúc (Bulk delete)
   */
  async bulkDelete(ids: number[]): Promise<number> {
    const all = await this.getAll();
    const initialLen = all.length;
    memoryData = all.filter((x) => !ids.includes(x.id));
    return initialLen - memoryData.length;
  },
};

// Export legacy function for backward compatibility
export async function getExampleList(): Promise<ExampleItem[]> {
  return ExampleService.getAll();
}
