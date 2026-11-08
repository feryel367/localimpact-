"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { useCases } from "@/container";
import { runAction, type ActionState } from "@/lib/action-state";
import { CAMPUS_PULSE_TAG } from "@/lib/cache-tags";
import {
  advanceSchema,
  assignSchema,
  commentSchema,
  reportIdSchema,
  reportSchema,
  similarSchema,
} from "@/lib/schemas";
import { requireUser } from "@/lib/session";

function refreshReports() {
  updateTag(CAMPUS_PULSE_TAG);
  revalidatePath("/reports", "layout");
}

const optionalPhoto = (value: FormDataEntryValue | null) =>
  value instanceof File && value.size > 0 ? value : null;

export async function createReportAction(_state: ActionState, data: FormData) {
  const user = await requireUser();
  let reportId = "";

  const result = await runAction(
    reportSchema,
    { ...Object.fromEntries(data), photo: optionalPhoto(data.get("photo")) },
    async ({ photo, ...report }) => {
      const photoBytes = photo ? new Uint8Array(await photo.arrayBuffer()) : null;
      ({ id: reportId } = await useCases.createReport.execute({ ...report, authorId: user.id, photoBytes }));
    },
  );

  if (result.status !== "success") return result;
  refreshReports();
  redirect(`/reports/${reportId}`);
}

export async function findSimilarAction(title: string, place: string) {
  await requireUser();
  const draft = similarSchema.safeParse({ title, place });
  return draft.success ? useCases.findSimilarReports.execute(draft.data) : [];
}

export async function supportReportAction(_state: ActionState, data: FormData) {
  const user = await requireUser();
  return runAction(reportIdSchema, Object.fromEntries(data), async ({ reportId }) => {
    await useCases.supportReport.execute(reportId, user);
    refreshReports();
  });
}

export async function assignReportAction(_state: ActionState, data: FormData) {
  const user = await requireUser();
  return runAction(assignSchema, Object.fromEntries(data), async (input) => {
    await useCases.assignReport.execute(input, user);
    refreshReports();
  });
}

export async function advanceReportAction(_state: ActionState, data: FormData) {
  const user = await requireUser();
  const input = { ...Object.fromEntries(data), note: data.get("note") ?? null };
  return runAction(advanceSchema, input, async (command) => {
    await useCases.advanceReport.execute(command, user);
    refreshReports();
  });
}

export async function addCommentAction(_state: ActionState, data: FormData) {
  const user = await requireUser();
  return runAction(commentSchema, Object.fromEntries(data), async (input) => {
    await useCases.addComment.execute(input, user);
    refreshReports();
  });
}
