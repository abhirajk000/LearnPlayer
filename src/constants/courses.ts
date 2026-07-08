export const NO_VIDEOS_IN_FOLDER_ERROR = "Please add Video in Folder";

export function missingVideoMessage(courseFolder: string, videoFile: string): string {
  return `${NO_VIDEOS_IN_FOLDER_ERROR}\n\n${courseFolder}\n\nAdd this file:\n${videoFile}`;
}

export function emptyCourseFolderMessage(courseFolder: string): string {
  return `${NO_VIDEOS_IN_FOLDER_ERROR}\n\n${courseFolder}\n\nCopy your lesson videos (.mp4, .mov, etc.) into this folder, then refresh the course.`;
}
