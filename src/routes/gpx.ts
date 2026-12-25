import { fingerprint, type Route, type RoutePoint } from "./route";

const UNFOGGED_NAMESPACE = "urn:unfogged:gpx:1";

const getDirectChildText = (element: Element, tagName: string): string | undefined => {
  const child = Array.from(element.children).find((candidate) => candidate.tagName === tagName);
  const text = child?.textContent?.trim();
  return text ? text : undefined;
};

const getFileNameWithoutExtension = (fileName: string): string => fileName.replace(/\.[^./\\]+$/, "");

const getRouteTimes = (track: Element): { startedAt?: number; endedAt?: number } | undefined => {
  const extensions = Array.from(track.children).find(
    (child) => child.localName === "extensions" && child.namespaceURI === track.namespaceURI,
  );
  const times = Array.from(extensions?.children ?? []).find(
    (child) => child.localName === "times" && child.namespaceURI === UNFOGGED_NAMESPACE,
  );
  if (times === undefined) {
    return undefined;
  }

  const readTime = (name: string): number | undefined => {
    const text = times.getAttribute(name);
    if (text === null) {
      return undefined;
    }
    const time = Number(text);
    if (text.trim() === "" || !Number.isFinite(new Date(time).getTime())) {
      throw new Error("Invalid route time in GPX.");
    }
    return time;
  };
  return { startedAt: readTime("startedAt"), endedAt: readTime("endedAt") };
};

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
      const routeTimes = getRouteTimes(track) ?? {
        startedAt: validTimes.length > 0 ? Math.min(...validTimes) : undefined,
        endedAt: validTimes.length > 0 ? Math.max(...validTimes) : undefined,
      };

      return [
        {
          id: fingerprint(segments),
          name: routeName,
          source,
          segments,
          startedAt: routeTimes.startedAt,
          endedAt: routeTimes.endedAt,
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

const routeTimeAttribute = (name: string, time: number | undefined): string => {
  if (time === undefined) {
    return "";
  }
  if (!Number.isFinite(new Date(time).getTime())) {
    throw new Error("Invalid route time in GPX.");
  }
  return ` ${name}="${time}"`;
};

export const toGpx = (routes: Route[]): string => {
  const tracks = routes.map((route) => {
    const segments = route.segments.map((segment) => `<trkseg>\n${segment.map(toTrackPoint).join("\n")}\n</trkseg>`);
    const startedAt = routeTimeAttribute("startedAt", route.startedAt);
    const endedAt = routeTimeAttribute("endedAt", route.endedAt);
    return `<trk><name>${escapeXml(route.name)}</name><type>${route.source}</type><extensions><unfogged:times${startedAt}${endedAt}/></extensions>\n${segments.join("\n")}\n</trk>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Unfogged" xmlns="http://www.topografix.com/GPX/1/1" xmlns:unfogged="${UNFOGGED_NAMESPACE}">
${tracks.join("\n")}
</gpx>
`;
};
