import { useEffect, useState } from "react";
import type { LessonFolderInfo } from "@/types";
import type { Lesson } from "@/types";
import { ipcService } from "@/services/ipc";
import { extractLessonMaterialsFromItems } from "@/utils/lessonFolder";
import { lessonVideoLookupPath } from "@/utils/lessonVideo";

interface LessonMaterialsState {
  loading: boolean;
  folderInfo: LessonFolderInfo | null;
  codeFolderPath: string | null;
  theoryContent: string | null;
  assignmentContent: string | null;
  assignmentFile: { name: string; path: string } | null;
}

const EMPTY: LessonMaterialsState = {
  loading: false,
  folderInfo: null,
  codeFolderPath: null,
  theoryContent: null,
  assignmentContent: null,
  assignmentFile: null,
};

export function useLessonMaterials(
  coursePath: string | undefined,
  lesson: Pick<Lesson, "videoPath" | "videoFile"> | undefined
): LessonMaterialsState {
  const [state, setState] = useState<LessonMaterialsState>(EMPTY);
  const videoLookup = lessonVideoLookupPath(coursePath, lesson);

  useEffect(() => {
    if (!coursePath || !videoLookup) {
      setState(EMPTY);
      return;
    }

    let cancelled = false;
    setState((prev) => ({ ...prev, loading: true }));

    void (async () => {
      const folderInfo = await ipcService.listLessonFolder(coursePath, videoLookup);
      if (cancelled) return;

      if (!folderInfo) {
        setState({
          loading: false,
          folderInfo: null,
          codeFolderPath: null,
          theoryContent: null,
          assignmentContent: null,
          assignmentFile: null,
        });
        return;
      }

      const codeFolder = folderInfo.items.find(
        (item) => item.type === "folder" && item.name.toLowerCase() === "code"
      );

      const { theory, assignment } = extractLessonMaterialsFromItems(folderInfo.items);
      const [theoryContent, assignmentContent] = await Promise.all([
        theory ? ipcService.readTextResource(theory.path) : Promise.resolve(null),
        assignment ? ipcService.readTextResource(assignment.path) : Promise.resolve(null),
      ]);

      if (cancelled) return;
      setState({
        loading: false,
        folderInfo,
        codeFolderPath: codeFolder?.path ?? null,
        theoryContent,
        assignmentContent,
        assignmentFile: assignment,
      });
    })();

    return () => {
      cancelled = true;
    };
  }, [coursePath, videoLookup]);

  return state;
}
