import { fingerprint, type Route, type RoutePoint } from "./route";

const childText = (element: Element, tagName: string): string =>
  element.querySelector(`:scope > ${tagName}`)?.textContent?.trim() ?? "";

export const parseGpx = (xml: string, fileName: string): Route[] => {
  const document = new DOMParser().parseFromString(xml, "application/xml");
  if (document.querySelector("parsererror")) {
    throw new Error("Invalid GPX XML");
  }

  return Array.from(document.querySelectorAll("trk")).flatMap((track): Route[] => {
    const segments = Array.from(track.querySelectorAll("trkseg"))
      .map((segment) =>
        Array.from(segment.querySelectorAll("trkpt")).flatMap((pointElement): RoutePoint[] => {
          // parseFloat, unlike Number, rejects empty strings.
          const lat = parseFloat(pointElement.getAttribute("lat") ?? "");
          const lng = parseFloat(pointElement.getAttribute("lon") ?? "");
          if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
            return [];
          }

          const point: RoutePoint = { lat, lng };
          const alt = parseFloat(childText(pointElement, "ele"));
          const time = Date.parse(childText(pointElement, "time"));
          if (Number.isFinite(alt)) {
            point.alt = alt;
          }
          if (Number.isFinite(time)) {
            point.time = time;
          }
          return [point];
        }),
      )
      .filter((points) => points.length >= 2);

    if (segments.length === 0) {
      return [];
    }

    const times = segments.flat().flatMap((point) => point.time ?? []);
    return [
      {
        id: fingerprint(segments),
        name: childText(track, "name") || fileName.replace(/\.[^./\\]+$/, ""),
        source: childText(track, "type") === "recorded" ? "recorded" : "imported",
        segments,
        startedAt: times[0],
        endedAt: times.at(-1),
      },
    ];
  });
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
