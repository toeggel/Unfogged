import { fingerprint, type Route, type RoutePoint } from "./route";

const getDirectChildText = (element: Element, tagName: string): string | undefined => {
  const child = Array.from(element.children).find((candidate) => candidate.tagName === tagName);
  const text = child?.textContent?.trim();
  return text ? text : undefined;
};

const getFileNameWithoutExtension = (fileName: string): string => fileName.replace(/\.[^./\\]+$/, "");

export const parseGpx = (xml: string, fileName: string): Route[] => {
  const document = new DOMParser().parseFromString(xml, "application/xml");
  if (document.querySelector("parsererror")) {
    throw new Error("Invalid GPX XML");
  }

  return Array.from(document.querySelectorAll("trk"))
    .map((track) => {
      const segments = Array.from(track.querySelectorAll("trkseg")).flatMap((segmentElement) => {
        const points = Array.from(segmentElement.querySelectorAll("trkpt")).flatMap((pointElement) => {
          const latitude = pointElement.getAttribute("lat");
          const longitude = pointElement.getAttribute("lon");
          if (latitude === null || latitude.trim() === "" || longitude === null || longitude.trim() === "") {
            return [];
          }

          const lat = Number(latitude);
          const lng = Number(longitude);
          if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            return [];
          }

          const point: RoutePoint = { lat, lng };
          const elevationText = getDirectChildText(pointElement, "ele");
          if (elevationText !== undefined) {
            const elevation = Number(elevationText);
            if (Number.isFinite(elevation)) {
              point.alt = elevation;
            }
          }

          const timeText = getDirectChildText(pointElement, "time");
          if (timeText !== undefined) {
            const time = Date.parse(timeText);
            if (Number.isFinite(time)) {
              point.time = time;
            }
          }

          return [point];
        });

        return points.length >= 2 ? [points] : [];
      });

      if (segments.length === 0) {
        return [];
      }

      const validTimes = segments.flat().flatMap((point) => (point.time === undefined ? [] : [point.time]));
      const routeName = getDirectChildText(track, "name") ?? getFileNameWithoutExtension(fileName);
      const source: Route["source"] = getDirectChildText(track, "type") === "recorded" ? "recorded" : "imported";

      return [
        {
          id: fingerprint(segments),
          name: routeName,
          source,
          segments,
          startedAt: validTimes.length > 0 ? Math.min(...validTimes) : undefined,
          endedAt: validTimes.length > 0 ? Math.max(...validTimes) : undefined,
        },
      ];
    })
    .flat();
};

const escapeXml = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const toTrackPoint = (point: RoutePoint): string => {
  const elevation = point.alt === undefined ? "" : `<ele>${point.alt}</ele>`;
  const time = point.time === undefined ? "" : `<time>${new Date(point.time).toISOString()}</time>`;
  return `<trkpt lat="${point.lat}" lon="${point.lng}">${elevation}${time}</trkpt>`;
};

export const toGpx = (routes: Route[]): string => {
  const tracks = routes.map((route) => {
    const segments = route.segments.map((segment) => `<trkseg>\n${segment.map(toTrackPoint).join("\n")}\n</trkseg>`);
    return `<trk><name>${escapeXml(route.name)}</name><type>${route.source}</type>\n${segments.join("\n")}\n</trk>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Unfogged" xmlns="http://www.topografix.com/GPX/1/1">
${tracks.join("\n")}
</gpx>
`;
};
