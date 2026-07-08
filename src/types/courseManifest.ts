export interface CourseSyncResult {
  coursePath: string;
  manifestPath: string;
  videosOnDisk: number;
  lessonsInManifest: number;
  lessonsAvailable: number;
}

export interface CourseManifestResource {
  name: string;
  path: string;
}

export interface CourseManifestLesson {
  id: string;
  title: string;
  video: string;
  description?: string;
  available?: boolean;
  sizeBytes?: number;
  durationSeconds?: number;
  resources?: CourseManifestResource[];
}

export interface CourseManifestModule {
  name: string;
  lessons: CourseManifestLesson[];
}

export interface CourseManifest {
  schema: string;
  id: string;
  title: string;
  description?: string;
  /** Resolved from manifest file location when "." */
  root: string;
  modules: CourseManifestModule[];
  resources?: CourseManifestResource[];
}
