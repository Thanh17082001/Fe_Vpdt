"use server";

import { z } from "zod";

import { revalidatePath } from "next/cache";
import { ExampleService } from "../services/example-service";
import type { ActionResult } from "@/types/action";
import { ROUTES } from "@/lib/constants/routes";
import { exampleFormSchema, type ExampleItem } from "../types";

export type ActionState = ActionResult<ExampleItem>;

/**
 * Server Action: Tạo mới bản ghi
 */
export async function createExampleAction(
  prevState: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  const rawData = {
    title: formData.get("title"),
    body: formData.get("body"),
    authorName: formData.get("authorName"),
    authorEmail: formData.get("authorEmail"),
    category: formData.get("category"),
    status: formData.get("status"),
    amount: formData.get("amount"),
  };

  const validated = exampleFormSchema.safeParse(rawData);

  if (!validated.success) {
    return {
      success: false,
      message: "Vui lòng kiểm tra lại các trường dữ liệu.",
      errors: z.flattenError(validated.error).fieldErrors,
    };
  }

  try {
    const created = await ExampleService.create(validated.data);
    revalidatePath(ROUTES.DASHBOARD.EXAMPLES.INDEX);
    return {
      success: true,
      message: `Đã tạo thành công bài viết #${created.id}`,
      data: created,
    };
  } catch {
    return {
      success: false,
      message: "Có lỗi xảy ra khi tạo mới dữ liệu.",
    };
  }
}

/**
 * Server Action: Cập nhật bản ghi
 */
export async function updateExampleAction(
  id: number,
  prevState: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  const rawData = {
    title: formData.get("title"),
    body: formData.get("body"),
    authorName: formData.get("authorName"),
    authorEmail: formData.get("authorEmail"),
    category: formData.get("category"),
    status: formData.get("status"),
    amount: formData.get("amount"),
  };

  const validated = exampleFormSchema.safeParse(rawData);

  if (!validated.success) {
    return {
      success: false,
      message: "Dữ liệu không hợp lệ.",
      errors: z.flattenError(validated.error).fieldErrors,
    };
  }

  try {
    const updated = await ExampleService.update(id, validated.data);
    if (!updated) {
      return {
        success: false,
        message: `Không tìm thấy bản ghi #${id} để cập nhật.`,
      };
    }

    revalidatePath(ROUTES.DASHBOARD.EXAMPLES.INDEX);
    revalidatePath(ROUTES.DASHBOARD.EXAMPLES.DETAILS(id));
    revalidatePath(ROUTES.DASHBOARD.EXAMPLES.EDIT(id));

    return {
      success: true,
      message: `Đã cập nhật thành công bản ghi #${id}`,
      data: updated,
    };
  } catch {
    return {
      success: false,
      message: "Lỗi trong quá trình cập nhật.",
    };
  }
}

/**
 * Server Action: Xoá 1 bản ghi
 */
export async function deleteExampleAction(id: number): Promise<ActionState> {
  try {
    const ok = await ExampleService.delete(id);
    if (!ok) {
      return {
        success: false,
        message: `Không tìm thấy bản ghi #${id} để xoá.`,
      };
    }

    revalidatePath(ROUTES.DASHBOARD.EXAMPLES.INDEX);
    return {
      success: true,
      message: `Đã xoá bản ghi #${id}`,
    };
  } catch {
    return {
      success: false,
      message: "Lỗi trong quá trình xoá bản ghi.",
    };
  }
}

/**
 * Server Action: Xoá nhiều bản ghi
 */
export async function bulkDeleteExampleAction(ids: number[]): Promise<ActionState> {
  try {
    const count = await ExampleService.bulkDelete(ids);
    revalidatePath(ROUTES.DASHBOARD.EXAMPLES.INDEX);
    return {
      success: true,
      message: `Đã xoá ${count} bản ghi đã chọn.`,
    };
  } catch {
    return {
      success: false,
      message: "Lỗi trong quá trình xoá nhiều bản ghi.",
    };
  }
}
