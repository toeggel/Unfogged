import { Capacitor, registerPlugin } from "@capacitor/core";
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";

import { toGpx } from "../routes/gpx";
import { type Route } from "../routes/route";

interface BackupFilePlugin {
  save(options: { filename: string; contents: string }): Promise<{ saved: boolean }>;
}

const BackupFile = registerPlugin<BackupFilePlugin>("BackupFile");

const pad = (value: number): string => String(value).padStart(2, "0");

// Web has no silent file writes; exports cover it there.
export const writeRecordedRouteFile = async (route: Route): Promise<void> => {
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  const start = new Date(route.startedAt ?? Date.now());
  const date = `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}`;
  const time = `${pad(start.getHours())}-${pad(start.getMinutes())}-${pad(start.getSeconds())}`;
  await Filesystem.writeFile({
    path: `Unfogged/${date}_${time}.gpx`,
    directory: Directory.Documents,
    data: toGpx([route]),
    encoding: Encoding.UTF8,
    recursive: true,
  });
};

export const saveGpxFile = async (filename: string, routes: Route[]): Promise<boolean> => {
  const contents = toGpx(routes);
  if (Capacitor.isNativePlatform()) {
    const { saved } = await BackupFile.save({ filename, contents });
    return saved;
  }

  const url = URL.createObjectURL(new Blob([contents], { type: "application/gpx+xml" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
};
